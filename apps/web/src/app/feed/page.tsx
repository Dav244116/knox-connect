
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Post = {
  id: string;
  author_id: string;
  content: string;
  created_at: string;
};

export default function FeedPage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const [posts, setPosts] = useState<Post[]>([]);
  const [content, setContent] = useState("");
  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [message, setMessage] = useState("");

  const loadPosts = useCallback(async () => {
    const { data, error } = await supabase
      .from("posts")
      .select("id, author_id, content, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
      return;
    }

    setPosts(data ?? []);
  }, [supabase]);

  useEffect(() => {
    let active = true;

    async function start() {
      const { data, error } = await supabase.auth.getSession();

      if (!active) return;

      if (error || !data.session) {
        router.replace("/");
        return;
      }

      setUserId(data.session.user.id);
      setEmail(data.session.user.email ?? "");
      await loadPosts();

      if (active) setLoading(false);
    }

    void start();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) router.replace("/");
      else {
        setUserId(session.user.id);
        setEmail(session.user.email ?? "");
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase, router, loadPosts]);

  async function createPost() {
    const text = content.trim();
    if (!text || !userId || posting) return;

    setPosting(true);
    setMessage("");

    const { error } = await supabase.from("posts").insert({
      author_id: userId,
      content: text,
    });

    if (error) setMessage(error.message);
    else {
      setContent("");
      await loadPosts();
      setMessage("Your post has been published.");
    }

    setPosting(false);
  }

  async function deletePost(id: string) {
    const { error } = await supabase.from("posts").delete().eq("id", id);

    if (error) {
      setMessage(error.message);
      return;
    }

    setPosts((current) => current.filter((post) => post.id !== id));
    setMessage("Post deleted.");
  }

  async function signOut() {
    await supabase.auth.signOut();
    router.replace("/");
  }

  if (loading) {
    return <main className="loading">Loading KNOX CONNECT...</main>;
  }

  return (
    <main className="page">
      <header className="header">
        <a href="/feed" className="logo">KNOX<span>CONNECT.</span></a>
        <div className="account">
          <span>{email}</span>
          <button onClick={signOut}>Sign out</button>
        </div>
      </header>

      <div className="layout">
        <aside className="sidebar">
          <p className="eyebrow">YOUR SPACE</p>
          <a className="active" href="/feed">⌂ Home Feed</a>
          <a href="#posts">◇ Posts</a>
          <p className="sidebar-note">CONNECT WITH PURPOSE.</p>
        </aside>

        <section className="main">
          <p className="eyebrow">YOUR COMMUNITY</p>
          <h1>Your Feed<span>.</span></h1>
          <p className="subtitle">See what's happening in your world.</p>

          <div className="composer">
            <strong>Create a post</strong>
            <p>Share something with your community.</p>
            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="What's on your mind?"
              maxLength={1000}
              rows={4}
            />
            <div className="composer-bottom">
              <span>{content.length}/1000</span>
              <button disabled={!content.trim() || posting} onClick={createPost}>
                {posting ? "Publishing..." : "Publish post ↗"}
              </button>
            </div>
          </div>

          {message && <p className="message" role="status">{message}</p>}

          <div className="posts-heading" id="posts">
            <h2>Latest posts</h2>
            <button onClick={() => void loadPosts()}>Refresh ↻</button>
          </div>

          {posts.length === 0 ? (
            <div className="empty">
              <h3>Your feed starts here.</h3>
              <p>Be the first to share something with your community.</p>
            </div>
          ) : (
            <div className="post-list">
              {posts.map((post) => (
                <article className="post" key={post.id}>
                  <div className="post-top">
                    <strong>
                      {post.author_id === userId ? "You" : "KNOX member"}
                    </strong>
                    <span>{new Date(post.created_at).toLocaleString()}</span>
                    {post.author_id === userId && (
                      <button className="delete" onClick={() => void deletePost(post.id)}>
                        Delete
                      </button>
                    )}
                  </div>
                  <p className="post-content">{post.content}</p>
                </article>
              ))}
            </div>
          )}
        </section>

        <aside className="right">
          <p className="eyebrow">WELCOME TO KNOX</p>
          <h2>Your world.<br />Your connection.</h2>
          <p>A community built around people, ideas and meaningful connections.</p>
        </aside>
      </div>

      <style jsx>{`
        :global(body) { margin: 0; background: #080b12; color: #f5f7ff; font-family: Arial, sans-serif; }
        .page { min-height: 100vh; background: #080b12; }
        .loading { min-height: 100vh; display: grid; place-items: center; color: #58a6ff; }
        .header { height: 76px; padding: 0 6%; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #20283a; }
        .logo { color: white; font-weight: 900; font-size: 21px; text-decoration: none; }
        .logo span, h1 span { color: #2589ff; }
        .account { display: flex; align-items: center; gap: 15px; color: #9ba9c0; font-size: 12px; }
        button { cursor: pointer; }
        .account button, .posts-heading button { border: 1px solid #263a58; background: #101a2b; color: #78b7ff; padding: 10px 15px; border-radius: 8px; }
        .layout { max-width: 1350px; margin: auto; padding: 36px 5%; display: grid; grid-template-columns: 190px minmax(0, 1fr) 220px; gap: 28px; }
        .sidebar { display: flex; flex-direction: column; gap: 12px; }
        .eyebrow { color: #5c9fe9; font-size: 10px; font-weight: 800; letter-spacing: 2px; }
        .sidebar a { color: #9caac0; text-decoration: none; padding: 12px; border-radius: 8px; font-size: 13px; }
        .sidebar .active { background: #10264a; color: #72b4ff; }
        .sidebar-note { margin-top: 20px; color: #71819a; font-size: 9px; letter-spacing: 1px; }
        h1 { font-size: 38px; margin: 8px 0; }
        .subtitle, .composer > p, .right > p:last-child { color: #8998b0; font-size: 13px; }
        .composer, .post, .empty, .right { background: #101725; border: 1px solid #202d43; border-radius: 14px; padding: 20px; }
        .composer > p { font-size: 11px; }
        textarea { box-sizing: border-box; width: 100%; margin-top: 15px; resize: vertical; border: 1px solid #27364e; border-radius: 10px; background: #0a111e; color: white; padding: 14px; font: inherit; outline: none; }
        textarea:focus { border-color: #2589ff; }
        .composer-bottom { display: flex; justify-content: space-between; align-items: center; margin-top: 12px; color: #75859e; font-size: 11px; }
        .composer-bottom button { border: 0; border-radius: 8px; padding: 11px 17px; color: white; background: #1877ec; font-weight: 700; }
        .composer-bottom button:disabled { opacity: .45; cursor: not-allowed; }
        .message { color: #7dbaff; font-size: 12px; }
        .posts-heading { display: flex; justify-content: space-between; align-items: center; margin: 28px 0 14px; }
        .posts-heading h2 { font-size: 16px; }
        .post-list { display: grid; gap: 13px; }
        .post-top { display: flex; align-items: center; gap: 12px; color: white; font-size: 13px; }
        .post-top span { color: #8190a8; font-size: 10px; }
        .delete { margin-left: auto; border: 0; background: transparent; color: #ff8b9a; }
        .post-content { white-space: pre-wrap; overflow-wrap: anywhere; color: #e2e9f5; font-size: 14px; line-height: 1.7; }
        .empty { text-align: center; padding: 35px 15px; }
        .empty p { color: #8a9ab3; font-size: 12px; }
        .right { margin-top: 75px; height: fit-content; }
        .right h2 { font-size: 22px; line-height: 1.4; }
        .right > p:last-child { line-height: 1.7; }
        @media(max-width: 950px) { .layout { grid-template-columns: 160px minmax(0, 1fr); } .right { display: none; } }
        @media(max-width: 650px) { .header { padding: 0 4%; } .account span { display: none; } .layout { display: block; padding: 25px 4%; } .sidebar { flex-direction: row; margin-bottom: 25px; flex-wrap: wrap; } .sidebar .eyebrow, .sidebar-note { display: none; } h1 { font-size: 32px; } }
      `}</style>
    </main>
  );
}
