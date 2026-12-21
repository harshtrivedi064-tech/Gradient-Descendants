"use client";

import React, { useEffect, useState } from "react";
import { Edit2, Plus, Save, Trash2, X } from "lucide-react";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { parseCsvOrArray } from "@/lib/utils";

/* ==================== ACHIEVEMENTS CRUD ==================== */
export function AchievementsAdminPanel({ onNotify }: { onNotify: (msg: string) => void }) {
  const [items, setItems] = useState<Array<Record<string, unknown>>>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    category: "Hackathon Award",
    description: "",
    issuer: "",
    achievedDate: "",
    imageUrl: "",
    proofUrl: "",
    verified: true,
  });

  const load = async () => {
    const res = await fetch("/api/achievements");
    const data = await res.json();
    setItems(data.achievements || []);
  };
  useEffect(() => {
    load();
  }, []);

  const reset = () => {
    setEditingId(null);
    setShowForm(false);
    setForm({
      title: "",
      category: "Hackathon Award",
      description: "",
      issuer: "",
      achievedDate: "",
      imageUrl: "",
      proofUrl: "",
      verified: true,
    });
  };

  const edit = (a: Record<string, unknown>) => {
    setEditingId(String(a.id));
    setShowForm(true);
    setForm({
      title: String(a.title || ""),
      category: String(a.category || "Milestone"),
      description: String(a.description || ""),
      issuer: String(a.issuer || ""),
      achievedDate: a.achievedDate ? String(a.achievedDate).slice(0, 10) : "",
      imageUrl: String(a.imageUrl || ""),
      proofUrl: String(a.proofUrl || ""),
      verified: Boolean(a.verified),
    });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(
      editingId ? `/api/achievements/${editingId}` : "/api/achievements",
      {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      }
    );
    if (res.ok) {
      onNotify(editingId ? "Achievement updated" : "Achievement added");
      reset();
      load();
    } else {
      const err = await res.json();
      onNotify(err.error || "Failed to save achievement");
    }
  };

  const remove = async (id: string) => {
    const res = await fetch(`/api/achievements/${id}`, { method: "DELETE" });
    if (res.ok) {
      onNotify("Achievement deleted");
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold">
          Verified Achievements ({items.length})
        </h2>
        <button
          type="button"
          onClick={() => {
            reset();
            setShowForm(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2 text-xs font-bold text-white"
        >
          <Plus className="h-3.5 w-3.5" /> Add Verified Achievement
        </button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="glass-panel rounded-2xl p-6 space-y-4 border border-violet-500/40 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold">
              {editingId ? "Edit Achievement" : "Add Achievement"}
            </h3>
            <button type="button" onClick={reset}>
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Achievement Title *"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <input
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              placeholder="Category"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <input
              value={form.issuer}
              onChange={(e) => setForm({ ...form, issuer: e.target.value })}
              placeholder="Issuer / Event"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <input
              type="date"
              value={form.achievedDate}
              onChange={(e) =>
                setForm({ ...form, achievedDate: e.target.value })
              }
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
          </div>
          <input
            value={form.proofUrl}
            onChange={(e) => setForm({ ...form, proofUrl: e.target.value })}
            placeholder="Verification / Certificate Proof URL"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
          />
          <textarea
            required
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Verified Description *"
            className="w-full rounded-xl border border-white/15 bg-white/5 p-3 outline-none"
          />
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.verified}
              onChange={(e) => setForm({ ...form, verified: e.target.checked })}
            />
            Verified (displays publicly on Achievements Wall &amp; live counter)
          </label>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2 font-bold text-white"
          >
            <Save className="h-3.5 w-3.5" /> Save Achievement
          </button>
        </form>
      )}

      <div className="space-y-3">
        {items.map((a) => (
          <div
            key={String(a.id)}
            className="glass-card rounded-2xl p-4 flex items-center justify-between gap-3"
          >
            <div>
              <p className="font-semibold text-sm">{String(a.title)}</p>
              <p className="text-xs text-muted">
                {String(a.category)} • {a.verified ? "Verified" : "Unverified"}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => edit(a)}
                className="rounded-lg border border-white/15 bg-white/5 p-2"
              >
                <Edit2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => remove(String(a.id))}
                className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== BLOG & ANNOUNCEMENTS CRUD ==================== */
export function BlogAdminPanel({ onNotify }: { onNotify: (msg: string) => void }) {
  const [posts, setPosts] = useState<Array<Record<string, unknown>>>([]);
  const [announcements, setAnnouncements] = useState<Array<Record<string, unknown>>>([]);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [showPostForm, setShowPostForm] = useState(false);
  const [postForm, setPostForm] = useState({
    title: "",
    excerpt: "",
    content: "",
    coverImage: "",
    category: "Engineering",
    tags: "",
    authorName: "Gradient Descendants Core",
    readingTime: 4,
    published: true,
    featured: false,
  });

  const [annForm, setAnnForm] = useState({
    title: "",
    message: "",
    type: "INFO",
    linkUrl: "",
    linkLabel: "",
    active: true,
    pinned: false,
  });

  const load = async () => {
    const [bRes, aRes] = await Promise.all([
      fetch("/api/blog?all=true"),
      fetch("/api/announcements?all=true"),
    ]);
    const bData = await bRes.json();
    const aData = await aRes.json();
    setPosts(bData.posts || []);
    setAnnouncements(aData.announcements || []);
  };
  useEffect(() => {
    load();
  }, []);

  const submitPost = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...postForm,
      tags: parseCsvOrArray(postForm.tags),
      readingTime: Number(postForm.readingTime),
    };
    const res = await fetch(
      editingPostId ? `/api/blog/${editingPostId}` : "/api/blog",
      {
        method: editingPostId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    if (res.ok) {
      onNotify(editingPostId ? "Post updated" : "Post published");
      setShowPostForm(false);
      setEditingPostId(null);
      load();
    } else {
      const err = await res.json();
      onNotify(err.error || "Failed to save post");
    }
  };

  const submitAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/announcements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(annForm),
    });
    if (res.ok) {
      onNotify("Announcement posted");
      setAnnForm({
        title: "",
        message: "",
        type: "INFO",
        linkUrl: "",
        linkLabel: "",
        active: true,
        pinned: false,
      });
      load();
    }
  };

  return (
    <div className="space-y-10">
      {/* Announcements section */}
      <div className="space-y-4">
        <h2 className="font-display text-2xl font-bold">
          Public Announcements ({announcements.length})
        </h2>
        <form onSubmit={submitAnnouncement} className="glass-panel rounded-2xl p-5 space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              required
              value={annForm.title}
              onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
              placeholder="Announcement Title *"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <select
              value={annForm.type}
              onChange={(e) => setAnnForm({ ...annForm, type: e.target.value })}
              className="rounded-xl border border-white/15 bg-obsidian px-3 py-2 outline-none"
            >
              <option value="INFO">INFO</option>
              <option value="OPERATION">OPERATION</option>
              <option value="RECRUITMENT">RECRUITMENT</option>
              <option value="EVENT">EVENT</option>
              <option value="URGENT">URGENT</option>
            </select>
            <input
              value={annForm.linkUrl}
              onChange={(e) => setAnnForm({ ...annForm, linkUrl: e.target.value })}
              placeholder="Link URL (e.g. /join)"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
          </div>
          <textarea
            required
            rows={2}
            value={annForm.message}
            onChange={(e) => setAnnForm({ ...annForm, message: e.target.value })}
            placeholder="Announcement message *"
            className="w-full rounded-xl border border-white/15 bg-white/5 p-3 outline-none"
          />
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={annForm.pinned}
                onChange={(e) => setAnnForm({ ...annForm, pinned: e.target.checked })}
              />
              Pin announcement
            </label>
            <button
              type="submit"
              className="rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2 font-bold text-white"
            >
              Post Announcement
            </button>
          </div>
        </form>

        <div className="space-y-2">
          {announcements.map((a) => (
            <div key={String(a.id)} className="glass-card rounded-xl p-3.5 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold">{String(a.title)}</p>
                <p className="text-xs text-muted">{String(a.message)}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await fetch(`/api/announcements/${a.id}`, { method: "DELETE" });
                  onNotify("Announcement deleted");
                  load();
                }}
                className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Blog section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold">
            Blog Posts ({posts.length})
          </h2>
          <button
            type="button"
            onClick={() => {
              setEditingPostId(null);
              setPostForm({
                title: "",
                excerpt: "",
                content: "",
                coverImage: "",
                category: "Engineering",
                tags: "",
                authorName: "Gradient Descendants Core",
                readingTime: 4,
                published: true,
                featured: false,
              });
              setShowPostForm(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2 text-xs font-bold text-white"
          >
            <Plus className="h-3.5 w-3.5" /> Write Post
          </button>
        </div>

        {showPostForm && (
          <form onSubmit={submitPost} className="glass-panel rounded-2xl p-6 space-y-3 border border-violet-500/40 text-xs">
            <div className="flex justify-between items-center">
              <h3 className="font-display text-lg font-bold">
                {editingPostId ? "Edit Blog Post" : "New Blog Post"}
              </h3>
              <button type="button" onClick={() => setShowPostForm(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                value={postForm.title}
                onChange={(e) => setPostForm({ ...postForm, title: e.target.value })}
                placeholder="Post Title *"
                className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
              />
              <input
                required
                value={postForm.category}
                onChange={(e) => setPostForm({ ...postForm, category: e.target.value })}
                placeholder="Category"
                className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
              />
              <input
                required
                value={postForm.authorName}
                onChange={(e) => setPostForm({ ...postForm, authorName: e.target.value })}
                placeholder="Author Name"
                className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
              />
              <input
                value={postForm.tags}
                onChange={(e) => setPostForm({ ...postForm, tags: e.target.value })}
                placeholder="Tags (comma-separated)"
                className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
              />
            </div>
            <ImageUploadField
              label="Cover Image"
              value={postForm.coverImage}
              onChange={(url) => setPostForm({ ...postForm, coverImage: url })}
              folder="blog"
            />
            <textarea
              required
              rows={2}
              value={postForm.excerpt}
              onChange={(e) => setPostForm({ ...postForm, excerpt: e.target.value })}
              placeholder="Short Excerpt *"
              className="w-full rounded-xl border border-white/15 bg-white/5 p-3 outline-none"
            />
            <textarea
              required
              rows={6}
              value={postForm.content}
              onChange={(e) => setPostForm({ ...postForm, content: e.target.value })}
              placeholder="Full Article Content *"
              className="w-full rounded-xl border border-white/15 bg-white/5 p-3 outline-none"
            />
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={postForm.published}
                onChange={(e) => setPostForm({ ...postForm, published: e.target.checked })}
              />
              Published
            </label>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2 font-bold text-white"
            >
              <Save className="h-3.5 w-3.5" /> Save Post
            </button>
          </form>
        )}

        <div className="space-y-3">
          {posts.map((p) => (
            <div key={String(p.id)} className="glass-card rounded-2xl p-4 flex items-center justify-between">
              <div>
                <p className="font-semibold text-sm">{String(p.title)}</p>
                <p className="text-xs text-muted">
                  {String(p.category)} • {p.published ? "Published" : "Draft"}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingPostId(String(p.id));
                    setPostForm({
                      title: String(p.title || ""),
                      excerpt: String(p.excerpt || ""),
                      content: String(p.content || ""),
                      coverImage: String(p.coverImage || ""),
                      category: String(p.category || "Engineering"),
                      tags: Array.isArray(p.tags) ? p.tags.join(", ") : "",
                      authorName: String(p.authorName || ""),
                      readingTime: Number(p.readingTime || 4),
                      published: Boolean(p.published),
                      featured: Boolean(p.featured),
                    });
                    setShowPostForm(true);
                  }}
                  className="rounded-lg border border-white/15 bg-white/5 p-2"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/blog/${p.id}`, { method: "DELETE" });
                    onNotify("Post deleted");
                    load();
                  }}
                  className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ==================== GALLERY CRUD ==================== */
export function GalleryAdminPanel({ onNotify }: { onNotify: (msg: string) => void }) {
  const [items, setItems] = useState<Array<Record<string, unknown>>>([]);
  const [form, setForm] = useState({
    title: "",
    caption: "",
    imageUrl: "",
    category: "Operations",
  });

  const load = async () => {
    const res = await fetch("/api/gallery");
    const data = await res.json();
    setItems(data.items || []);
  };
  useEffect(() => {
    load();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/gallery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      onNotify("Gallery item added");
      setForm({ title: "", caption: "", imageUrl: "", category: "Operations" });
      load();
    } else {
      const err = await res.json();
      onNotify(err.error || "Failed to add gallery item");
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-bold">
        Gallery Management ({items.length})
      </h2>
      <form onSubmit={submit} className="glass-panel rounded-2xl p-5 space-y-3 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Title *"
            className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
          />
          <input
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            placeholder="Category (Operations, Hackathons, Team)"
            className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
          />
        </div>
        <ImageUploadField
          label="Image *"
          value={form.imageUrl}
          onChange={(url) => setForm({ ...form, imageUrl: url })}
          folder="gallery"
        />
        <input
          value={form.caption}
          onChange={(e) => setForm({ ...form, caption: e.target.value })}
          placeholder="Caption"
          className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
        />
        <button
          type="submit"
          className="rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2 font-bold text-white"
        >
          Add to Gallery
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => (
          <div key={String(item.id)} className="glass-card rounded-2xl overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={String(item.imageUrl)}
              alt={String(item.title)}
              className="h-40 w-full object-cover"
            />
            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold">{String(item.title)}</p>
                <p className="text-xs text-muted">{String(item.category)}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await fetch(`/api/gallery/${item.id}`, { method: "DELETE" });
                  onNotify("Gallery item deleted");
                  load();
                }}
                className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
