import { useState, useEffect } from "react";
import API from "./api";
import {
  Heart,
  ShieldCheck,
  BookOpen,
  Activity,
  PlusCircle,
  CheckCircle,
  XCircle,
  LogOut,
} from "lucide-react";

export default function App() {
  const [user, setUser] = useState(
    () => JSON.parse(localStorage.getItem("user")) || null,
  );
  const [activeTab, setActiveTab] = useState("articles");
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "Registered User",
  });

  // Data States
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [articles, setArticles] = useState([]);
  const [pendingArticles, setPendingArticles] = useState([]);
  const [centres, setCentres] = useState([]);
  const [cityFilter, setCityFilter] = useState("");

  // Forms
  const [articleForm, setArticleForm] = useState({
    title: "",
    summary: "",
    content: "",
    category: "",
  });
  const [categoryForm, setCategoryForm] = useState({
    name: "",
    description: "",
  });
  const [centreForm, setCentreForm] = useState({
    name: "",
    city: "",
    specialization: "",
    contactNumber: "",
    address: "",
  });
  const [feedbackForm, setFeedbackForm] = useState({
    articleId: "",
    rating: 5,
    comment: "",
  });
  const [feedbackList, setFeedbackList] = useState([]);

  // Innovation: Mood Check-In & Triage
  const [checkInForm, setCheckInForm] = useState({
    stressLevel: 3,
    stressorTag: "Stress",
  });
  const [triageResult, setTriageResult] = useState(null);

  useEffect(() => {
    fetchCategories();
    fetchArticles();
    fetchCentres();
  }, []);

  useEffect(() => {
    if (user?.role === "Admin") fetchPendingArticles();
  }, [user]);

  const fetchCategories = async () => {
    const { data } = await API.get("/categories");
    setCategories(data);
    if (data.length > 0 && !articleForm.category) {
      setArticleForm((prev) => ({ ...prev, category: data[0]._id }));
    }
  };

  // Uses Hierarchical Routing when a category is selected: /categories/:categoryId/articles
  const fetchArticles = async (catId = "") => {
    setSelectedCategory(catId);
    setFeedbackForm({ articleId: "", rating: 5, comment: "" });
    setFeedbackList([]);
    const url = catId ? `/categories/${catId}/articles` : "/articles";
    const { data } = await API.get(url);
    setArticles(data);
  };

  const fetchPendingArticles = async () => {
    const { data } = await API.get("/articles/pending");
    setPendingArticles(data);
  };

  const fetchCentres = async (city = "") => {
    const { data } = await API.get(city ? `/centres?city=${city}` : "/centres");
    setCentres(data);
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    try {
      if (authMode === "register") {
        await API.post("/auth/register", authForm);
        alert("Registration successful! Please log in.");
        setAuthMode("login");
      } else {
        const { data } = await API.post("/auth/login", {
          email: authForm.email,
          password: authForm.password,
        });
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        setUser(data.user);
      }
    } catch (err) {
      alert(err.response?.data?.message || "Authentication error");
    }
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
  };

  const submitArticle = async (e) => {
    e.preventDefault();
    try {
      await API.post("/articles", articleForm);
      alert(
        "Article submitted! Admin approval is required before public listing.",
      );
      setArticleForm({ ...articleForm, title: "", summary: "", content: "" });
      fetchArticles(selectedCategory);
      if (user?.role === "Admin") fetchPendingArticles();
    } catch (err) {
      alert(
        err.response?.data?.errors?.[0]?.msg ||
          err.response?.data?.message ||
          "Error submitting article",
      );
    }
  };

  const reviewArticle = async (id, status) => {
    await API.patch(`/articles/${id}/review`, { status });
    fetchPendingArticles();
    fetchArticles(selectedCategory);
  };

  const loadFeedback = async (articleId) => {
    setFeedbackForm({ ...feedbackForm, articleId });
    const { data } = await API.get(`/articles/${articleId}/feedback`);
    setFeedbackList(data);
  };

  const submitFeedback = async (e) => {
    e.preventDefault();
    try {
      await API.post(`/articles/${feedbackForm.articleId}/feedback`, {
        rating: Number(feedbackForm.rating),
        comment: feedbackForm.comment,
      });
      setFeedbackForm({ ...feedbackForm, comment: "" });
      loadFeedback(feedbackForm.articleId);
    } catch (err) {
      alert(err.response?.data?.message || "Login required to post feedback");
    }
  };

  const runMoodCheckIn = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post("/check-in", {
        stressLevel: Number(checkInForm.stressLevel),
        stressorTag: checkInForm.stressorTag,
      });
      setTriageResult(data);
    } catch (err) {
      alert(
        err.response?.data?.message || "Please login to run a mood check-in",
      );
    }
  };

  const addCategory = async (e) => {
    e.preventDefault();
    await API.post("/categories", categoryForm);
    setCategoryForm({ name: "", description: "" });
    fetchCategories();
  };

  const addCentre = async (e) => {
    e.preventDefault();
    await API.post("/centres", centreForm);
    setCentreForm({
      name: "",
      city: "",
      specialization: "",
      contactNumber: "",
      address: "",
    });
    fetchCentres();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Navbar */}
      <header className="bg-teal-700 text-white shadow">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <Heart className="w-7 h-7 text-teal-200" />
            <div>
              <h1 className="text-xl font-bold">
                Mental Wellness Resource Portal
              </h1>
              <p className="text-xs text-teal-100">
                Verified Community Support & Educational Hub
              </p>
            </div>
          </div>
          {user ? (
            <div className="flex items-center gap-3 text-sm">
              <span className="bg-teal-800 px-3 py-1 rounded-full">
                {user.name} ({user.role})
              </span>
              <button
                onClick={logout}
                className="flex items-center gap-1 bg-rose-600 hover:bg-rose-700 px-3 py-1 rounded"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div>
          ) : (
            <button
              onClick={() => setActiveTab("auth")}
              className="bg-white text-teal-800 font-semibold px-4 py-1.5 rounded"
            >
              Login / Register
            </button>
          )}
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-4 flex flex-wrap gap-2 py-2 text-sm font-medium">
          <button
            onClick={() => setActiveTab("articles")}
            className={`px-3 py-2 rounded flex items-center gap-1.5 ${activeTab === "articles" ? "bg-teal-100 text-teal-800" : "hover:bg-slate-100"}`}
          >
            <BookOpen className="w-4 h-4" /> Wellness Articles
          </button>
          <button
            onClick={() => setActiveTab("centres")}
            className={`px-3 py-2 rounded flex items-center gap-1.5 ${activeTab === "centres" ? "bg-teal-100 text-teal-800" : "hover:bg-slate-100"}`}
          >
            <ShieldCheck className="w-4 h-4" /> Verified Counselling Centres
          </button>
          <button
            onClick={() => setActiveTab("checkin")}
            className={`px-3 py-2 rounded flex items-center gap-1.5 ${activeTab === "checkin" ? "bg-teal-100 text-teal-800" : "hover:bg-slate-100"}`}
          >
            <Activity className="w-4 h-4" /> Mood Check-In & Triage
          </button>
          {(user?.role === "Resource Contributor" ||
            user?.role === "Admin") && (
            <button
              onClick={() => setActiveTab("contribute")}
              className={`px-3 py-2 rounded flex items-center gap-1.5 ${activeTab === "contribute" ? "bg-teal-100 text-teal-800" : "hover:bg-slate-100"}`}
            >
              <PlusCircle className="w-4 h-4" /> Submit Article
            </button>
          )}
          {user?.role === "Admin" && (
            <button
              onClick={() => setActiveTab("admin")}
              className={`px-3 py-2 rounded flex items-center gap-1.5 ${activeTab === "admin" ? "bg-teal-100 text-teal-800" : "hover:bg-slate-100"}`}
            >
              Admin Panel ({pendingArticles.length} Pending)
            </button>
          )}
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {/* AUTH TAB */}
        {activeTab === "auth" && !user && (
          <div className="max-w-md mx-auto bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-bold mb-4">
              {authMode === "login" ? "Sign In" : "Create Account"}
            </h2>
            <form onSubmit={handleAuth} className="space-y-3">
              {authMode === "register" && (
                <>
                  <input
                    type="text"
                    placeholder="Full Name"
                    required
                    className="w-full border p-2 rounded"
                    value={authForm.name}
                    onChange={(e) =>
                      setAuthForm({ ...authForm, name: e.target.value })
                    }
                  />
                  <select
                    className="w-full border p-2 rounded"
                    value={authForm.role}
                    onChange={(e) =>
                      setAuthForm({ ...authForm, role: e.target.value })
                    }
                  >
                    <option value="Registered User">Registered User</option>
                    <option value="Resource Contributor">
                      Resource Contributor
                    </option>
                    <option value="Admin">Admin</option>
                  </select>
                </>
              )}
              <input
                type="email"
                placeholder="Email Address"
                required
                className="w-full border p-2 rounded"
                value={authForm.email}
                onChange={(e) =>
                  setAuthForm({ ...authForm, email: e.target.value })
                }
              />
              <input
                type="password"
                placeholder="Password (min 6 chars)"
                required
                className="w-full border p-2 rounded"
                value={authForm.password}
                onChange={(e) =>
                  setAuthForm({ ...authForm, password: e.target.value })
                }
              />
              <button
                type="submit"
                className="w-full bg-teal-700 text-white py-2 rounded font-semibold"
              >
                {authMode === "login" ? "Login" : "Register"}
              </button>
            </form>
            <button
              onClick={() =>
                setAuthMode(authMode === "login" ? "register" : "login")
              }
              className="mt-3 text-sm text-teal-700 underline"
            >
              {authMode === "login"
                ? "Need an account? Register here"
                : "Already registered? Login"}
            </button>
          </div>
        )}

        {/* ARTICLES TAB */}
        {activeTab === "articles" && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-sm font-semibold">Filter by Category:</span>
              <button
                onClick={() => fetchArticles("")}
                className={`px-3 py-1 rounded-full text-sm ${selectedCategory === "" ? "bg-teal-700 text-white" : "bg-white border"}`}
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  onClick={() => fetchArticles(cat._id)}
                  className={`px-3 py-1 rounded-full text-sm ${selectedCategory === cat._id ? "bg-teal-700 text-white" : "bg-white border"}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {articles.map((art) => (
                <div
                  key={art._id}
                  className="bg-white p-5 rounded-lg shadow border border-slate-100 flex flex-col justify-between"
                >
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wide text-teal-700 bg-teal-50 px-2 py-0.5 rounded">
                      {art.category?.name || "General"}
                    </span>
                    <h3 className="text-lg font-bold mt-2">{art.title}</h3>
                    <p className="text-sm text-slate-600 mt-1">{art.summary}</p>
                    <p className="text-sm text-slate-700 mt-3 whitespace-pre-line">
                      {art.content}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t flex justify-between items-center text-xs text-slate-500">
                    <span>By {art.contributor?.name || "Contributor"}</span>
                    <button
                      onClick={() => loadFeedback(art._id)}
                      className="text-teal-700 font-semibold hover:underline"
                    >
                      View / Add Feedback
                    </button>
                  </div>
                </div>
              ))}
              {articles.length === 0 && (
                <p className="text-slate-500">
                  No approved articles found in this category yet.
                </p>
              )}
            </div>

            {/* Hierarchical Feedback Drawer */}
            {feedbackForm.articleId && (
              <div className="bg-white p-5 rounded-lg shadow border mt-6">
                <h4 className="font-bold mb-3">
                  Community Feedback (Hierarchical Route)
                </h4>
                {user && (
                  <form
                    onSubmit={submitFeedback}
                    className="flex flex-wrap gap-2 mb-4"
                  >
                    <select
                      className="border p-2 rounded"
                      value={feedbackForm.rating}
                      onChange={(e) =>
                        setFeedbackForm({
                          ...feedbackForm,
                          rating: e.target.value,
                        })
                      }
                    >
                      {[5, 4, 3, 2, 1].map((r) => (
                        <option key={r} value={r}>
                          {r} Stars
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="Share helpful feedback..."
                      required
                      className="flex-1 border p-2 rounded"
                      value={feedbackForm.comment}
                      onChange={(e) =>
                        setFeedbackForm({
                          ...feedbackForm,
                          comment: e.target.value,
                        })
                      }
                    />
                    <button
                      type="submit"
                      className="bg-teal-700 text-white px-4 py-2 rounded"
                    >
                      Post
                    </button>
                  </form>
                )}
                <div className="space-y-2">
                  {feedbackList.map((fb) => (
                    <div
                      key={fb._id}
                      className="p-2.5 bg-slate-50 rounded text-sm"
                    >
                      <span className="font-semibold">{fb.user?.name}</span> (
                      {fb.rating}/5): {fb.comment}
                    </div>
                  ))}
                  {feedbackList.length === 0 && (
                    <p className="text-sm text-slate-500">No feedback yet.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* COUNSELLING CENTRES TAB */}
        {activeTab === "centres" && (
          <div className="space-y-4">
            <div className="flex gap-2 max-w-md">
              <input
                type="text"
                placeholder="Filter by city (e.g., Mysuru)..."
                className="flex-1 border p-2 rounded bg-white"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
              />
              <button
                onClick={() => fetchCentres(cityFilter)}
                className="bg-teal-700 text-white px-4 py-2 rounded"
              >
                Search
              </button>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {centres.map((c) => (
                <div
                  key={c._id}
                  className="bg-white p-5 rounded-lg shadow border-l-4 border-teal-600"
                >
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-lg">{c.name}</h3>
                    <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-semibold">
                      Verified
                    </span>
                  </div>
                  <p className="text-sm text-teal-700 font-medium">
                    {c.specialization}
                  </p>
                  <p className="text-sm text-slate-600 mt-2">
                    {c.address}, {c.city}
                  </p>
                  <p className="text-sm font-semibold mt-1">
                    Helpline: {c.contactNumber}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* INNOVATION: MOOD CHECK-IN & TRIAGE TAB */}
        {activeTab === "checkin" && (
          <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow space-y-4">
            <h2 className="text-xl font-bold">
              Guided Mood Check-In & Resource Triage
            </h2>
            <p className="text-sm text-slate-600">
              Rate your current stress level (1 = Calm, 5 = Severe Distress) to
              receive personalized wellness guides and immediate support
              contacts.
            </p>
            <form onSubmit={runMoodCheckIn} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1">
                  Current Stress Level: {checkInForm.stressLevel} / 5
                </label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  className="w-full"
                  value={checkInForm.stressLevel}
                  onChange={(e) =>
                    setCheckInForm({
                      ...checkInForm,
                      stressLevel: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">
                  Primary Focus / Stressor
                </label>
                <select
                  className="w-full border p-2 rounded"
                  value={checkInForm.stressorTag}
                  onChange={(e) =>
                    setCheckInForm({
                      ...checkInForm,
                      stressorTag: e.target.value,
                    })
                  }
                >
                  <option value="Stress">Academic / Work Stress</option>
                  <option value="Sleep">Sleep & Healthy Habits</option>
                  <option value="Anxiety">
                    Anxiety & Emotional Well-being
                  </option>
                  <option value="Mindfulness">Mindfulness & Focus</option>
                </select>
              </div>
              <button
                type="submit"
                className="bg-teal-700 text-white px-5 py-2 rounded font-semibold"
              >
                Get Personalized Guidance
              </button>
            </form>

            {triageResult && (
              <div
                className={`p-4 rounded-lg border ${triageResult.triageStatus === "HIGH_DISTRESS_SUPPORT_TRIGGERED" ? "bg-rose-50 border-rose-300" : "bg-teal-50 border-teal-200"}`}
              >
                <p className="font-bold">{triageResult.guidanceMessage}</p>
                {triageResult.urgentSupport?.length > 0 && (
                  <div className="mt-3">
                    <p className="text-sm font-semibold text-rose-800">
                      Verified Support Centres:
                    </p>
                    {triageResult.urgentSupport.map((s) => (
                      <p key={s._id} className="text-sm">
                        • {s.name} ({s.city}) —{" "}
                        <strong>{s.contactNumber}</strong>
                      </p>
                    ))}
                  </div>
                )}
                {triageResult.recommendedArticles?.length > 0 && (
                  <div className="mt-3">
                    <p className="text-sm font-semibold">
                      Recommended Reading:
                    </p>
                    {triageResult.recommendedArticles.map((a) => (
                      <p key={a._id} className="text-sm">
                        • {a.title}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* CONTRIBUTOR TAB */}
        {activeTab === "contribute" && (
          <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-bold mb-4">
              Submit Educational Wellness Article
            </h2>
            <form onSubmit={submitArticle} className="space-y-3">
              <input
                type="text"
                placeholder="Article Title"
                required
                className="w-full border p-2 rounded"
                value={articleForm.title}
                onChange={(e) =>
                  setArticleForm({ ...articleForm, title: e.target.value })
                }
              />
              <select
                className="w-full border p-2 rounded"
                value={articleForm.category}
                onChange={(e) =>
                  setArticleForm({ ...articleForm, category: e.target.value })
                }
                required
              >
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Short Summary (min 10 chars)"
                required
                className="w-full border p-2 rounded"
                value={articleForm.summary}
                onChange={(e) =>
                  setArticleForm({ ...articleForm, summary: e.target.value })
                }
              />
              <textarea
                rows="5"
                placeholder="Full Article Content (min 20 chars)"
                required
                className="w-full border p-2 rounded"
                value={articleForm.content}
                onChange={(e) =>
                  setArticleForm({ ...articleForm, content: e.target.value })
                }
              />
              <button
                type="submit"
                className="bg-teal-700 text-white px-5 py-2 rounded font-semibold"
              >
                Submit for Admin Review
              </button>
            </form>
          </div>
        )}

        {/* ADMIN PANEL TAB */}
        {activeTab === "admin" && user?.role === "Admin" && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-lg shadow">
              <h3 className="font-bold text-lg mb-3">
                Pending Contributor Articles ({pendingArticles.length})
              </h3>
              {pendingArticles.map((art) => (
                <div
                  key={art._id}
                  className="border p-4 rounded mb-3 flex justify-between items-center gap-4"
                >
                  <div>
                    <h4 className="font-bold">{art.title}</h4>
                    <p className="text-xs text-slate-500">
                      By {art.contributor?.name} | Category:{" "}
                      {art.category?.name}
                    </p>
                    <p className="text-sm mt-1">{art.summary}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => reviewArticle(art._id, "approved")}
                      className="bg-emerald-600 text-white px-3 py-1.5 rounded flex items-center gap-1 text-sm"
                    >
                      <CheckCircle className="w-4 h-4" /> Approve
                    </button>
                    <button
                      onClick={() => reviewArticle(art._id, "rejected")}
                      className="bg-rose-600 text-white px-3 py-1.5 rounded flex items-center gap-1 text-sm"
                    >
                      <XCircle className="w-4 h-4" /> Reject
                    </button>
                  </div>
                </div>
              ))}
              {pendingArticles.length === 0 && (
                <p className="text-sm text-slate-500">
                  No pending submissions.
                </p>
              )}
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <form
                onSubmit={addCategory}
                className="bg-white p-5 rounded-lg shadow space-y-3"
              >
                <h3 className="font-bold">Add Wellness Category</h3>
                <input
                  type="text"
                  placeholder="Category Name (e.g., Stress Management)"
                  required
                  className="w-full border p-2 rounded"
                  value={categoryForm.name}
                  onChange={(e) =>
                    setCategoryForm({ ...categoryForm, name: e.target.value })
                  }
                />
                <input
                  type="text"
                  placeholder="Description"
                  required
                  className="w-full border p-2 rounded"
                  value={categoryForm.description}
                  onChange={(e) =>
                    setCategoryForm({
                      ...categoryForm,
                      description: e.target.value,
                    })
                  }
                />
                <button
                  type="submit"
                  className="bg-teal-700 text-white px-4 py-2 rounded text-sm font-semibold"
                >
                  Create Category
                </button>
              </form>

              <form
                onSubmit={addCentre}
                className="bg-white p-5 rounded-lg shadow space-y-3"
              >
                <h3 className="font-bold">Add Verified Counselling Centre</h3>
                <input
                  type="text"
                  placeholder="Centre Name"
                  required
                  className="w-full border p-2 rounded"
                  value={centreForm.name}
                  onChange={(e) =>
                    setCentreForm({ ...centreForm, name: e.target.value })
                  }
                />
                <input
                  type="text"
                  placeholder="City (e.g., Mysuru)"
                  required
                  className="w-full border p-2 rounded"
                  value={centreForm.city}
                  onChange={(e) =>
                    setCentreForm({ ...centreForm, city: e.target.value })
                  }
                />
                <input
                  type="text"
                  placeholder="Specialization"
                  required
                  className="w-full border p-2 rounded"
                  value={centreForm.specialization}
                  onChange={(e) =>
                    setCentreForm({
                      ...centreForm,
                      specialization: e.target.value,
                    })
                  }
                />
                <input
                  type="text"
                  placeholder="Contact Number"
                  required
                  className="w-full border p-2 rounded"
                  value={centreForm.contactNumber}
                  onChange={(e) =>
                    setCentreForm({
                      ...centreForm,
                      contactNumber: e.target.value,
                    })
                  }
                />
                <input
                  type="text"
                  placeholder="Full Address"
                  required
                  className="w-full border p-2 rounded"
                  value={centreForm.address}
                  onChange={(e) =>
                    setCentreForm({ ...centreForm, address: e.target.value })
                  }
                />
                <button
                  type="submit"
                  className="bg-teal-700 text-white px-4 py-2 rounded text-sm font-semibold"
                >
                  Add Verified Centre
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
