import { useState } from "react";
import "./App.css";

function similarity(text1 = "", text2 = "") {
  const words1 = text1.toLowerCase().split(/\s+/).filter(Boolean);
  const words2 = text2.toLowerCase().split(/\s+/).filter(Boolean);

  if (!words1.length || !words2.length) return 0;

  const common = words1.filter((word) => words2.includes(word));
  return Math.round(
    (common.length / Math.max(words1.length, words2.length)) * 100
  );
}

function getMatches(items) {
  const lostItems = items.filter((item) => item.type === "Lost");
  const foundItems = items.filter((item) => item.type === "Found");
  const matches = [];

  lostItems.forEach((lost) => {
    foundItems.forEach((found) => {
      if (lost.category !== found.category) return;

      const nameScore = similarity(lost.name, found.name);
      const placeScore = similarity(lost.place, found.place);
      const score = Math.round(nameScore * 0.7 + placeScore * 0.3);

      if (score >= 20) {
        matches.push({
          id: `${lost.id}-${found.id}`,
          lost,
          found,
          score,
        });
      }
    });
  });

  return matches.sort((a, b) => b.score - a.score);
}

function App() {
  const [items, setItems] = useState([]);
  const [type, setType] = useState("Lost");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Electronics");
  const [place, setPlace] = useState("");
  const [phone, setPhone] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [activePage, setActivePage] = useState("home");
  const [adminFilter, setAdminFilter] = useState("All");
  const [verified, setVerified] = useState({});
  const [answers, setAnswers] = useState({});

  const matches = getMatches(items);

  function resetForm() {
    setName("");
    setPlace("");
    setPhone("");
    setDescription("");
    setImage("");
    setQuestion("");
    setAnswer("");
    setError("");
    setType("Lost");
    setCategory("Electronics");
  }

  function addItem(e) {
    e.preventDefault();
    setError("");

    if (!name.trim() || !place.trim() || !description.trim()) {
      setError("Please fill in all required fields.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (!question.trim() || !answer.trim()) {
      setError("Please enter an ownership question and its answer.");
      return;
    }

    const newItem = {
      id: Date.now(),
      type,
      name: name.trim(),
      category,
      place: place.trim(),
      phone: phone.trim(),
      description: description.trim(),
      image,
      question: question.trim(),
      answer: answer.trim().toLowerCase(),
    };

    setItems((previous) => [newItem, ...previous]);
    resetForm();
    setActivePage("reports");
    alert(`${type} item reported successfully!`);
  }

  function handleImage(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      setImage(reader.result);
      setError("");
    };

    reader.readAsDataURL(file);
  }

  function removeReport(id) {
    setItems((previous) => previous.filter((item) => item.id !== id));
    setVerified({});
    setAnswers({});
  }

  // Only someone who knows the report's secret answer can delete it.
  function deleteOwnReport(item, recovered = false) {
    const enteredAnswer = window.prompt(
      `Enter the private answer to ${recovered ? "confirm recovery and delete" : "delete"} this ${item.type} report:`
    );

    if (enteredAnswer === null) return;

    if (enteredAnswer.trim().toLowerCase() !== item.answer) {
      alert("Incorrect answer. This report has not been deleted.");
      return;
    }

    const confirmed = window.confirm(
      recovered
        ? "Have you received your item? This will permanently remove the Lost report from this demo."
        : "Are you sure you want to delete your report?"
    );

    if (confirmed) {
      removeReport(item.id);
      alert(
        recovered
          ? "Item marked as recovered! The Lost report has been deleted."
          : "Your report has been deleted successfully."
      );
    }
  }

  function verifyOwnership(match) {
    const enteredAnswer = (answers[match.id] || "").trim().toLowerCase();

    if (!enteredAnswer) {
      alert("Please enter the answer to the ownership question.");
      return;
    }

    if (enteredAnswer === match.lost.answer) {
      setVerified((previous) => ({
        ...previous,
        [match.id]: true,
      }));
      alert("Ownership verified successfully!");
    } else {
      setVerified((previous) => ({
        ...previous,
        [match.id]: false,
      }));
      alert("Incorrect answer. Please try again.");
    }
  }

  function deleteAsAdmin(id) {
    if (window.confirm("Admin: Are you sure you want to delete this report?")) {
      removeReport(id);
    }
  }

  function goTo(page) {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const filteredItems =
    adminFilter === "All"
      ? items
      : items.filter((item) => item.type === adminFilter);

  const verifiedCount = Object.values(verified).filter(Boolean).length;

  return (
    <div className="app">
      <nav className="navbar">
        <div className="logo" onClick={() => goTo("home")}>
          🔎 Lost & Found Detective
        </div>

        <div className="nav-links">
          <button onClick={() => goTo("home")}>Home</button>
          <button onClick={() => goTo("report")}>Report Item</button>
          <button onClick={() => goTo("reports")}>Reports</button>
          <button onClick={() => goTo("matches")}>Matches</button>
          <button onClick={() => goTo("admin")}>Admin</button>
        </div>
      </nav>

      {activePage === "home" && (
        <main>
          <section className="hero">
            <div className="hero-content">
              <span className="hero-tag">SMART LOST & FOUND PLATFORM</span>
              <h1>Lost Something? Let's Find It.</h1>
              <p>
                Report lost and found items, discover possible matches, and
                reconnect people with their belongings.
              </p>

              <div className="hero-buttons">
                <button className="primary-btn" onClick={() => goTo("report")}>
                  Report an Item
                </button>
                <button
                  className="secondary-btn"
                  onClick={() => goTo("matches")}
                >
                  Find Matches
                </button>
              </div>
            </div>
            <div className="hero-icon">🕵️‍♂️</div>
          </section>

          <section className="stats">
            <div className="stat-card">
              <span>📦</span>
              <h2>{items.length}</h2>
              <p>Total Reports</p>
            </div>
            <div className="stat-card">
              <span>🔍</span>
              <h2>{matches.length}</h2>
              <p>Possible Matches</p>
            </div>
            <div className="stat-card">
              <span>✅</span>
              <h2>{verifiedCount}</h2>
              <p>Verified Matches</p>
            </div>
          </section>

          <section className="how-section">
            <h2>How It Works</h2>
            <p className="section-subtitle">
              Four simple steps to recover your belongings.
            </p>

            <div className="how-grid">
              <div className="how-card">
                <span>📝</span>
                <h3>1. Report</h3>
                <p>Submit details about your lost or found item.</p>
              </div>
              <div className="how-card">
                <span>🤖</span>
                <h3>2. Match</h3>
                <p>Our matching system finds similar reports.</p>
              </div>
              <div className="how-card">
                <span>🔐</span>
                <h3>3. Verify</h3>
                <p>Answer the private question to verify ownership.</p>
              </div>
              <div className="how-card">
                <span>🎉</span>
                <h3>4. Recover</h3>
                <p>Get your item back and remove your report.</p>
              </div>
            </div>
          </section>
        </main>
      )}

      {activePage === "report" && (
        <section className="page-section">
          <div className="section-heading">
            <h1>Report an Item</h1>
            <p>Give us the details so we can help find the owner.</p>
          </div>

          <form className="report-form" onSubmit={addItem}>
            <label>Report Type</label>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="Lost">I Lost an Item</option>
              <option value="Found">I Found an Item</option>
            </select>

            <label>Item Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Example: Black Wallet"
            />

            <label>Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option>Electronics</option>
              <option>Documents</option>
              <option>Wallet</option>
              <option>Keys</option>
              <option>Bags</option>
              <option>Clothing</option>
              <option>Accessories</option>
              <option>Other</option>
            </select>

            <label>Location</label>
            <input
              value={place}
              onChange={(e) => setPlace(e.target.value)}
              placeholder="Where was it lost or found?"
            />

            <label>Contact Number (Private)</label>
            <input
              type="tel"
              maxLength="10"
              value={phone}
              onChange={(e) =>
                setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
              }
              placeholder="Enter your 10-digit mobile number"
            />
            <small className="privacy-note">
              🔒 Your number is shown only after ownership verification.
            </small>

            <label>Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the item..."
              rows="4"
            />

            <label>Upload Item Image</label>
            <input type="file" accept="image/*" onChange={handleImage} />

            {image && (
              <div className="image-preview">
                <img src={image} alt="Item preview" />
                <button
                  type="button"
                  className="remove-image"
                  onClick={() => setImage("")}
                >
                  Remove Image
                </button>
              </div>
            )}

            <div className="private-question">
              <h3>🔐 Private Ownership Verification</h3>
              <p>
                Remember your answer. You will need it to verify ownership or
                delete your report later.
              </p>

              <label>Private Question</label>
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Example: What is inside the wallet?"
              />

              <label>Correct Answer (Private)</label>
              <input
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Enter your secret answer"
              />
            </div>

            {error && <p className="error-message">{error}</p>}

            <button className="primary-btn submit-btn" type="submit">
              Submit Report
            </button>
          </form>
        </section>
      )}

      {activePage === "reports" && (
        <section className="page-section">
          <div className="section-heading">
            <h1>All Reports</h1>
            <p>Browse lost and found reports.</p>
          </div>

          {items.length === 0 ? (
            <div className="empty-state">
              <span>📭</span>
              <h2>No reports yet</h2>
              <p>Be the first to report a lost or found item.</p>
              <button className="primary-btn" onClick={() => goTo("report")}>
                Add Report
              </button>
            </div>
          ) : (
            <div className="item-grid">
              {items.map((item) => (
                <article className="item-card" key={item.id}>
                  {item.image && (
                    <img
                      className="item-image"
                      src={item.image}
                      alt={item.name}
                    />
                  )}

                  <div className="item-card-content">
                    <span
                      className={`type-badge ${
                        item.type === "Lost" ? "lost-badge" : "found-badge"
                      }`}
                    >
                      {item.type}
                    </span>

                    <h3>{item.name}</h3>
                    <p><strong>Category:</strong> {item.category}</p>
                    <p><strong>Location:</strong> {item.place}</p>
                    <p>{item.description}</p>
                    <p className="private-label">
                      🔒 Contact number is private
                    </p>

                    <button
                      className="owner-delete-btn"
                      onClick={() => deleteOwnReport(item)}
                    >
                      🗑️ Delete My {item.type} Report
                    </button>
                    <small className="delete-hint">
                      The report owner must enter their private answer.
                    </small>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {activePage === "matches" && (
        <section className="page-section">
          <div className="section-heading">
            <h1>Smart Matches</h1>
            <p>Possible matches between lost and found reports.</p>
          </div>

          {matches.length === 0 ? (
            <div className="empty-state">
              <span>🔎</span>
              <h2>No matches found yet</h2>
              <p>
                Add Lost and Found reports in the same category to find
                possible matches.
              </p>
            </div>
          ) : (
            <div className="matches-list">
              {matches.map((match) => (
                <article className="match-card" key={match.id}>
                  <div className="match-score">
                    <span>✨ {match.score}% Match</span>
                  </div>

                  <div className="match-items">
                    <div className="match-item">
                      {match.lost.image && (
                        <img src={match.lost.image} alt={match.lost.name} />
                      )}
                      <span className="type-badge lost-badge">LOST</span>
                      <h3>{match.lost.name}</h3>
                      <p>📍 {match.lost.place}</p>
                    </div>

                    <div className="match-arrow">⇄</div>

                    <div className="match-item">
                      {match.found.image && (
                        <img src={match.found.image} alt={match.found.name} />
                      )}
                      <span className="type-badge found-badge">FOUND</span>
                      <h3>{match.found.name}</h3>
                      <p>📍 {match.found.place}</p>
                    </div>
                  </div>

                  <div className="ownership-box">
                    {verified[match.id] ? (
                      <div className="verification-success">
                        <h3>✅ Ownership Verified!</h3>
                        <p>
                          The answer is correct. Contact the person who
                          reported the lost item.
                        </p>

                        <div className="verified-contact">
                          <span>📞 Lost Item Owner's Contact Number</span>
                          <a href={`tel:${match.lost.phone}`}>
                            {match.lost.phone}
                          </a>
                        </div>

                        <button
                          className="owner-delete-btn recovered-btn"
                          onClick={() => deleteOwnReport(match.lost, true)}
                        >
                          🎉 I Got My Item Back — Mark as Recovered & Delete
                        </button>
                        <small className="delete-hint">
                          Enter your Lost report's private answer to confirm
                          deletion.
                        </small>
                      </div>
                    ) : (
                      <>
                        <h3>🔐 Verify Ownership</h3>
                        <p>{match.lost.question}</p>
                        <input
                          type="text"
                          value={answers[match.id] || ""}
                          onChange={(e) =>
                            setAnswers((previous) => ({
                              ...previous,
                              [match.id]: e.target.value,
                            }))
                          }
                          placeholder="Enter your answer"
                        />
                        <button
                          className="primary-btn verify-btn"
                          onClick={() => verifyOwnership(match)}
                        >
                          Verify & Reveal Contact
                        </button>
                        <small>
                          The contact number appears only after a correct
                          answer.
                        </small>
                      </>
                    )}
                  </div>

                  <div className="found-owner-action">
                    <p>
                      Posted this Found report? You can remove your own report
                      when it is no longer needed.
                    </p>
                    <button
                      className="owner-delete-btn"
                      onClick={() => deleteOwnReport(match.found)}
                    >
                      🗑️ Delete My Found Report
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {activePage === "admin" && (
        <section className="page-section">
          <div className="section-heading">
            <h1>Admin Dashboard</h1>
            <p>Manage submitted reports.</p>
          </div>

          <div className="admin-stats">
            <div className="stat-card">
              <h2>{items.length}</h2>
              <p>Total Reports</p>
            </div>
            <div className="stat-card">
              <h2>{items.filter((item) => item.type === "Lost").length}</h2>
              <p>Lost Reports</p>
            </div>
            <div className="stat-card">
              <h2>{items.filter((item) => item.type === "Found").length}</h2>
              <p>Found Reports</p>
            </div>
          </div>

          <div className="admin-filter">
            <label>Filter Reports:</label>
            <select
              value={adminFilter}
              onChange={(e) => setAdminFilter(e.target.value)}
            >
              <option>All</option>
              <option>Lost</option>
              <option>Found</option>
            </select>
          </div>

          {filteredItems.length === 0 ? (
            <div className="empty-state">
              <h2>No reports available</h2>
            </div>
          ) : (
            <div className="admin-list">
              {filteredItems.map((item) => (
                <div className="admin-item" key={item.id}>
                  <div>
                    <span
                      className={`type-badge ${
                        item.type === "Lost" ? "lost-badge" : "found-badge"
                      }`}
                    >
                      {item.type}
                    </span>
                    <h3>{item.name}</h3>
                    <p>{item.category} • {item.place}</p>
                    <p className="private-label">
                      🔒 Contact number and answer are private
                    </p>
                  </div>

                  <button
                    className="delete-btn"
                    onClick={() => deleteAsAdmin(item.id)}
                  >
                    Admin Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      <footer className="footer">
        <h3>🔎 Lost & Found Detective</h3>
        <p>Helping people find what matters.</p>
        <small>Hackathon Project • Built with React</small>
      </footer>
    </div>
  );
}

export default App;