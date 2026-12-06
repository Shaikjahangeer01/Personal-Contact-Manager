import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownUp,
  AtSign,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  CircleHelp,
  ContactRound,
  Mail,
  MapPin,
  MoreHorizontal,
  Pencil,
  Phone,
  Plus,
  Search,
  Sparkles,
  Trash2,
  UsersRound,
  X,
} from "lucide-react";

const emptyContact = {
  name: "",
  email: "",
  phone: "",
  address: "",
  notes: "",
};

function initials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function avatarColor(name = "") {
  const colors = ["lavender", "peach", "mint", "blue", "rose", "gold"];
  const score = [...name].reduce((total, character) => total + character.charCodeAt(0), 0);
  return colors[score % colors.length];
}

async function request(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      message = body.error || body.message || message;
    } catch {
      // The response may not contain JSON.
    }
    throw new Error(message);
  }

  return response.status === 204 ? null : response.json();
}

function ContactForm({ contact, onClose, onSave }) {
  const [values, setValues] = useState(contact || emptyContact);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function updateField(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSave(values);
      onClose();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
        <div className="dialog-heading">
          <div>
            <span className="eyebrow">{contact ? "CONTACT DETAILS" : "NEW CONNECTION"}</span>
            <h2 id="dialog-title">{contact ? "Edit contact" : "Add a contact"}</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close dialog">
            <X size={19} />
          </button>
        </div>
        <form className="contact-form" onSubmit={submit}>
          <label>
            Full name <span className="required">*</span>
            <input autoFocus name="name" value={values.name} onChange={updateField} required maxLength={120} placeholder="e.g. Taylor Morgan" />
          </label>
          <div className="form-grid">
            <label>
              Email address
              <input name="email" type="email" value={values.email || ""} onChange={updateField} maxLength={160} placeholder="taylor@example.com" />
            </label>
            <label>
              Phone number
              <input name="phone" type="tel" value={values.phone || ""} onChange={updateField} maxLength={40} placeholder="+1 (555) 000-0000" />
            </label>
          </div>
          <label>
            Address
            <input name="address" value={values.address || ""} onChange={updateField} maxLength={255} placeholder="City, country" />
          </label>
          <label>
            Notes
            <textarea name="notes" value={values.notes || ""} onChange={updateField} rows="3" maxLength={2000} placeholder="Add a note to remember..." />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="dialog-actions">
            <button className="button button-secondary" type="button" onClick={onClose}>Cancel</button>
            <button className="button button-primary" type="submit" disabled={saving}>
              {saving ? "Saving..." : <><Check size={16} /> {contact ? "Save changes" : "Create contact"}</>}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function App() {
  const [contacts, setContacts] = useState([]);
  const [query, setQuery] = useState("");
  const [activeContact, setActiveContact] = useState(null);
  const [dialogContact, setDialogContact] = useState(undefined);
  const [deleteContact, setDeleteContact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadContacts() {
    setLoading(true);
    setError("");
    try {
      const result = await request("/api/contacts");
      setContacts(result);
      setActiveContact((current) => result.find((contact) => contact.id === current?.id) || result[0] || null);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadContacts();
  }, []);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(""), 3000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const filteredContacts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return contacts;
    return contacts.filter((contact) =>
      [contact.name, contact.email, contact.phone, contact.address]
        .some((value) => value?.toLowerCase().includes(normalizedQuery)),
    );
  }, [contacts, query]);

  async function saveContact(values) {
    const editing = dialogContact && dialogContact !== "new";
    const saved = await request(
      editing ? `/api/contacts/${dialogContact.id}` : "/api/contacts",
      {
        method: editing ? "PUT" : "POST",
        body: JSON.stringify(values),
      },
    );
    setContacts((current) => editing
      ? current.map((item) => item.id === saved.id ? saved : item)
      : [...current, saved]);
    setActiveContact(saved);
    setNotice(editing ? "Contact updated" : "Contact added");
  }

  async function removeContact() {
    try {
      await request(`/api/contacts/${deleteContact.id}`, { method: "DELETE" });
      setContacts((current) => current.filter((item) => item.id !== deleteContact.id));
      setActiveContact((current) => current?.id === deleteContact.id
        ? contacts.find((item) => item.id !== deleteContact.id) || null
        : current);
      setNotice("Contact deleted");
      setDeleteContact(null);
    } catch (deleteError) {
      setError(deleteError.message);
      setDeleteContact(null);
    }
  }

  const emailCount = contacts.filter((contact) => contact.email).length;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="Contactly home">
          <span className="brand-mark"><ContactRound size={20} strokeWidth={2.2} /></span>
          <span>contact<span className="brand-light">ly</span></span>
        </a>
        <div className="workspace-picker">
          <span className="workspace-avatar">J</span>
          <span className="workspace-copy"><strong>Jahangeer's space</strong><small>Personal workspace</small></span>
          <ChevronDown size={16} />
        </div>
        <span className="nav-label">WORKSPACE</span>
        <nav className="side-nav" aria-label="Main navigation">
          <a className="nav-item active" href="#contacts"><UsersRound size={18} /> Contacts <span>{contacts.length}</span></a>
          <a className="nav-item" href="#contacts" onClick={(event) => event.preventDefault()}><Sparkles size={18} /> Favorites <span className="coming-soon">SOON</span></a>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span className="tip-icon"><Sparkles size={16} /></span>
            <strong>Good connections<br />start with a note.</strong>
            <p>Add a little context to make every relationship more personal.</p>
            <button type="button" onClick={() => setDialogContact("new")}>Add your first note <span>→</span></button>
          </div>
          <a className="nav-item help-link" href="mailto:support@example.com"><CircleHelp size={18} /> Help & support</a>
          <div className="profile">
            <span className="profile-avatar">J</span>
            <span className="workspace-copy"><strong>Jahangeer</strong><small>Free plan</small></span>
            <MoreHorizontal size={19} />
          </div>
        </div>
      </aside>

      <main className="main-content" id="contacts">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> <strong>Contacts</strong></div>
          <div className="topbar-actions"><span className={`status-dot ${error ? "status-error" : ""}`} /> {error ? "Connection issue" : loading ? "Syncing contacts..." : "All changes saved"} <button className="help-button" aria-label="Help"><CircleHelp size={18} /></button></div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <div className="eyebrow page-eyebrow"><span className="eyebrow-line" /> YOUR PERSONAL ADDRESS BOOK</div>
              <h1>Your people,<br className="mobile-break" /> one place<span className="heading-period">.</span></h1>
              <p className="welcome-copy">Keep the people who matter close. A little more organized,<br className="desktop-break" /> a lot more personal.</p>
            </div>
            <button className="button button-primary add-button" onClick={() => setDialogContact("new")}><Plus size={18} /> Add contact</button>
          </section>

          <section className="stat-row" aria-label="Contact summary">
            <article className="stat-card">
              <div className="stat-icon stat-icon-purple"><UsersRound size={18} /></div>
              <div><span className="stat-label">Total contacts</span><strong>{contacts.length}</strong></div>
              <span className="stat-foot">in your circle</span>
            </article>
            <article className="stat-card">
              <div className="stat-icon stat-icon-green"><Mail size={18} /></div>
              <div><span className="stat-label">With an email</span><strong>{emailCount}</strong></div>
              <span className="stat-foot">easy to reach</span>
            </article>
            <article className="stat-card stat-card-note">
              <div className="stat-note-icon"><Sparkles size={18} /></div>
              <div><span className="stat-label">A little reminder</span><strong>People first, always.</strong></div>
              <span className="stat-foot">your space, your pace</span>
            </article>
          </section>

          <section className="contacts-section">
            <div className="section-heading">
              <div>
                <h2>Your contacts <span className="count-pill">{contacts.length}</span></h2>
                <p>A collection of people worth keeping close.</p>
              </div>
              <button className="sort-button" type="button" onClick={() => setContacts((current) => [...current].sort((a, b) => a.name.localeCompare(b.name)))}>
                <ArrowDownUp size={15} /> Name <ChevronDown size={14} />
              </button>
            </div>

            <div className="contacts-toolbar">
              <label className="search-field">
                <Search size={17} />
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name, email or phone..." aria-label="Search contacts" />
                <kbd>⌘ K</kbd>
              </label>
              <div className="filter-button"><UsersRound size={16} /> All contacts <ChevronDown size={14} /></div>
            </div>

            {error && contacts.length > 0 && <div className="error-banner" role="alert"><span>{error}</span><button onClick={loadContacts} type="button">Try again</button></div>}

            {loading ? (
              <div className="loading-state"><span className="spinner" /> Loading your contacts...</div>
            ) : error && contacts.length === 0 ? (
              <div className="empty-state">
                <div className="empty-illustration"><ContactRound size={29} /></div>
                <h3>Can’t reach your contacts</h3>
                <p>Check that the contact manager backend is running, then try again.</p>
                <button className="button button-secondary" onClick={loadContacts}>Try again</button>
              </div>
            ) : filteredContacts.length === 0 ? (
              <div className="empty-state">
                <div className="empty-illustration"><ContactRound size={29} /></div>
                <h3>{query ? "No contacts found" : "Your circle starts here"}</h3>
                <p>{query ? "Try another name, email, or phone number." : "Add someone you’d like to keep in touch with."}</p>
                {!query && <button className="button button-primary" onClick={() => setDialogContact("new")}><Plus size={17} /> Add your first contact</button>}
              </div>
            ) : (
              <div className="contact-layout">
                <div className="contact-list" role="list" aria-label="Contacts">
                  {filteredContacts.map((contact) => (
                    <button
                      className={`contact-row ${activeContact?.id === contact.id ? "selected" : ""}`}
                      key={contact.id}
                      type="button"
                      role="listitem"
                      onClick={() => setActiveContact(contact)}
                    >
                      <span className={`contact-avatar ${avatarColor(contact.name)}`}>{initials(contact.name)}</span>
                      <span className="contact-main"><strong>{contact.name}</strong><small>{contact.email || contact.phone || "No contact details yet"}</small></span>
                      <span className="contact-date">{contact.address || "—"}</span>
                      <MoreHorizontal className="row-more" size={18} />
                    </button>
                  ))}
                </div>

                {activeContact && (
                  <aside className="contact-detail" aria-label={`${activeContact.name} details`}>
                    <div className="detail-topline">
                      <span className="eyebrow">CONTACT CARD</span>
                      <button className="icon-button" type="button" aria-label="Edit contact" onClick={() => setDialogContact(activeContact)}><Pencil size={16} /></button>
                    </div>
                    <div className={`detail-avatar ${avatarColor(activeContact.name)}`}>{initials(activeContact.name)}</div>
                    <h3>{activeContact.name}</h3>
                    <p className="detail-caption">Part of your circle</p>
                    <div className="detail-divider" />
                    <div className="detail-fields">
                      <div className="detail-field"><span className="detail-field-icon"><AtSign size={16} /></span><span><small>EMAIL</small><strong>{activeContact.email || "Not added yet"}</strong></span></div>
                      <div className="detail-field"><span className="detail-field-icon"><Phone size={16} /></span><span><small>PHONE</small><strong>{activeContact.phone || "Not added yet"}</strong></span></div>
                      <div className="detail-field"><span className="detail-field-icon"><MapPin size={16} /></span><span><small>ADDRESS</small><strong>{activeContact.address || "Not added yet"}</strong></span></div>
                    </div>
                    <div className="note-card"><span><BriefcaseBusiness size={15} /> A NOTE TO SELF</span><p>{activeContact.notes || "No notes yet. Add something you'll want to remember."}</p></div>
                    <button className="delete-link" type="button" onClick={() => setDeleteContact(activeContact)}><Trash2 size={15} /> Delete contact</button>
                  </aside>
                )}
              </div>
            )}
          </section>
          <footer className="page-footer"><span>Made for the people who make life, life.</span><span>CONTACTLY <span className="footer-heart">♥</span> 2026</span></footer>
        </div>
      </main>

      {dialogContact !== undefined && (
        <ContactForm
          contact={dialogContact === "new" ? null : dialogContact}
          onClose={() => setDialogContact(undefined)}
          onSave={saveContact}
        />
      )}
      {deleteContact && (
        <div className="dialog-backdrop" role="presentation">
          <section className="dialog delete-dialog" role="alertdialog" aria-modal="true" aria-labelledby="delete-title">
            <div className="delete-symbol"><Trash2 size={20} /></div>
            <h2 id="delete-title">Remove this contact?</h2>
            <p><strong>{deleteContact.name}</strong> will be removed from your address book. This can’t be undone.</p>
            <div className="dialog-actions">
              <button className="button button-secondary" onClick={() => setDeleteContact(null)}>Keep contact</button>
              <button className="button button-danger" onClick={removeContact}>Delete contact</button>
            </div>
          </section>
        </div>
      )}
      {notice && <div className="toast" role="status"><Check size={17} /> {notice}</div>}
    </div>
  );
}

export default App;
