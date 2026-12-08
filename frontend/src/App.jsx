import { useCallback, useEffect, useMemo, useState } from 'react'
import { GoogleLogin } from '@react-oauth/google'
import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

function getErrorMessage(error) {
  return error.response?.data?.message || error.message || 'Something went wrong.'
}

function App() {
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('erp-session') || 'null')
    } catch {
      sessionStorage.removeItem('erp-session')
      return null
    }
  })
  const [organisations, setOrganisations] = useState([])
  const [search, setSearch] = useState('')
  const [loginError, setLoginError] = useState('')
  const [toast, setToast] = useState('')
  const [dialog, setDialog] = useState(null)
  const [saving, setSaving] = useState(false)

  const isAdmin = session?.role === 'ROLE_ADMIN'

  const showError = useCallback((error) => {
    setToast(getErrorMessage(error))
  }, [])

  const loadOrganisations = useCallback(async (query = '') => {
    if (!session?.token) return
    try {
      const response = await api.get('/organisations', {
        params: query.trim() ? { search: query.trim() } : {},
        headers: { Authorization: `Bearer ${session.token}` },
      })
      setOrganisations(response.data)
    } catch (error) {
      showError(error)
    }
  }, [session, showError])

  useEffect(() => {
    if (!session) return
    const timer = window.setTimeout(() => loadOrganisations(search), 180)
    return () => window.clearTimeout(timer)
  }, [session, search, loadOrganisations])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 4500)
    return () => window.clearTimeout(timer)
  }, [toast])

  async function login(credential) {
    setLoginError('')
    try {
      const response = await api.post('/auth/google', { idToken: credential })
      sessionStorage.setItem('erp-session', JSON.stringify(response.data))
      setSession(response.data)
    } catch (error) {
      setLoginError(getErrorMessage(error))
    }
  }

  function logout() {
    sessionStorage.removeItem('erp-session')
    setSession(null)
    setOrganisations([])
    setSearch('')
  }

  async function submitOrganisation(event) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const contacts = [...form.querySelectorAll('[data-contact-row]')].map((row, index) => ({
      firstName: data.get(`hrContacts[${index}].firstName`).trim(),
      lastName: data.get(`hrContacts[${index}].lastName`).trim(),
      email: data.get(`hrContacts[${index}].email`).trim(),
      contactNumber: data.get(`hrContacts[${index}].contactNumber`).trim(),
    }))
    const payload = {
      name: data.get('name').trim(),
      address: data.get('address').trim(),
      hrContacts: contacts,
    }
    const validation = validateOrganisation(payload)
    if (Object.keys(validation).length) {
      setDialog((current) => ({ ...current, fieldErrors: validation }))
      return
    }

    setSaving(true)
    try {
      const config = { headers: { Authorization: `Bearer ${session.token}` } }
      if (dialog.organisation) {
        await api.put(`/organisations/${dialog.organisation.id}`, payload, config)
        setToast('Organisation updated.')
      } else {
        await api.post('/organisations', payload, config)
        setToast('Organisation registered.')
      }
      setDialog(null)
      await loadOrganisations(search)
    } catch (error) {
      setDialog((current) => ({ ...current, fieldErrors: error.response?.data?.fieldErrors || {} }))
      showError(error)
    } finally {
      setSaving(false)
    }
  }

  async function deleteOrganisation(organisation) {
    try {
      await api.delete(`/organisations/${organisation.id}`, {
        headers: { Authorization: `Bearer ${session.token}` },
      })
      setDialog(null)
      setToast('Organisation deleted.')
      await loadOrganisations(search)
    } catch (error) {
      setDialog(null)
      showError(error)
    }
  }

  async function simulateDelete() {
    try {
      await api.delete('/organisations/1', {
        headers: { Authorization: `Bearer ${session.token}` },
      })
      setToast('Request unexpectedly succeeded.')
    } catch (error) {
      showError(error)
    }
  }

  const filteredCount = useMemo(() => organisations.length, [organisations])

  if (!session) {
    return (
      <main className="login-page">
        <div className="login-card">
          <div className="brand-mark">A</div>
          <p className="eyebrow">ACADEMIC ERP · MODULE 8.1</p>
          <h1>Outreach Organisation Portal</h1>
          <p className="muted">Sign in with your registered employee Google account to continue.</p>
          {loginError && <div className="alert error" role="alert">{loginError}</div>}
          {!import.meta.env.VITE_GOOGLE_CLIENT_ID && (
            <div className="alert warning">Set <code>VITE_GOOGLE_CLIENT_ID</code> in <code>frontend/.env</code>.</div>
          )}
          <div className="google-button">
            <GoogleLogin
              onSuccess={(credentialResponse) => credentialResponse.credential && login(credentialResponse.credential)}
              onError={() => setLoginError('Google sign-in could not be completed. Please try again.')}
              useOneTap={false}
            />
          </div>
          <div className="login-foot"><span className="status-dot" /> Secure employee access</div>
        </div>
      </main>
    )
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Academic ERP home">
          <span className="brand-mark small">A</span>
          <span>Academic <b>ERP</b></span>
        </a>
        <div className="user-area">
          <div className="user-copy">
            <strong>{session.fullName}</strong>
            <span>{session.email}</span>
          </div>
          <span className="badge department">{session.department}</span>
          <span className={`badge ${isAdmin ? 'admin' : 'user'}`}>
            {isAdmin ? 'ADMIN · Outreach' : 'NORMAL USER · Read only'}
          </span>
          <button className="button button-quiet" onClick={logout}>Log out</button>
        </div>
      </header>

      <section className="content">
        <div className="page-heading">
          <div>
            <p className="eyebrow">PARTNER DIRECTORY</p>
            <h1>Organisations</h1>
            <p className="muted">Manage industry partners and their HR points of contact.</p>
          </div>
          {isAdmin && <button className="button button-primary" onClick={() => setDialog({ type: 'form' })}>＋ Register Organisation</button>}
        </div>

        <div className="toolbar">
          <label className="searchbox">
            <span aria-hidden="true">⌕</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search organisation, address or HR contact..." />
            {search && <button aria-label="Clear search" onClick={() => setSearch('')}>×</button>}
          </label>
          <span className="result-count">{filteredCount} {filteredCount === 1 ? 'organisation' : 'organisations'}</span>
        </div>

        {organisations.length ? (
          <div className="organisation-list">
            {organisations.map((organisation) => (
              <article className="organisation-card" key={organisation.id}>
                <div className="organisation-main">
                  <div className="org-icon">{organisation.name.slice(0, 1).toUpperCase()}</div>
                  <div className="org-info">
                    <h2>{organisation.name}</h2>
                    <p><span className="inline-icon">⌖</span>{organisation.address}</p>
                  </div>
                  {isAdmin && (
                    <div className="card-actions">
                      <button className="button button-quiet" onClick={() => setDialog({ type: 'form', organisation })}>Edit</button>
                      <button className="button button-danger-quiet" onClick={() => setDialog({ type: 'delete', organisation })}>Delete</button>
                    </div>
                  )}
                </div>
                <div className="contacts">
                  <div className="contacts-heading"><span>HR CONTACTS</span><span>{organisation.hrContacts.length}</span></div>
                  <div className="contact-grid">
                    {organisation.hrContacts.map((contact) => (
                      <div className="contact" key={contact.id}>
                        <div className="avatar">{contact.firstName.slice(0, 1)}{contact.lastName.slice(0, 1)}</div>
                        <div>
                          <strong>{contact.firstName} {contact.lastName}</strong>
                          <a href={`mailto:${contact.email}`}>{contact.email}</a>
                          <a href={`tel:${contact.contactNumber}`}>{contact.contactNumber}</a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state"><div>⌕</div><h2>No organisations found</h2><p>Try a different search or register a new organisation.</p></div>
        )}

        {!isAdmin && (
          <aside className="demo-panel">
            <div><span className="demo-icon">⌘</span><div><strong>Viva RBAC Demo: Test Unauthorized Write</strong><p>Send a real delete request using your read-only token to demonstrate server-side access control.</p></div></div>
            <button className="button button-outline" onClick={simulateDelete}>Simulate Admin Delete Request</button>
          </aside>
        )}
      </section>

      <footer>Academic ERP <span>·</span> Organisation Registration <span>·</span> Module 8.1</footer>

      {toast && <div className="toast" role="status"><span>!</span>{toast}<button onClick={() => setToast('')} aria-label="Dismiss">×</button></div>}
      {dialog?.type === 'form' && (
        <OrganisationDialog
          organisation={dialog.organisation}
          fieldErrors={dialog.fieldErrors || {}}
          saving={saving}
          onClose={() => setDialog(null)}
          onSubmit={submitOrganisation}
          onAddContact={() => setDialog((current) => ({ ...current, contactCount: (current.contactCount || current.organisation?.hrContacts.length || 1) + 1 }))}
          contactCount={dialog.contactCount || dialog.organisation?.hrContacts.length || 1}
        />
      )}
      {dialog?.type === 'delete' && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setDialog(null)}>
          <section className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="delete-title">
            <div className="confirm-icon">!</div>
            <h2 id="delete-title">Delete organisation?</h2>
            <p><strong>{dialog.organisation.name}</strong> and all associated HR contacts will be permanently removed.</p>
            <div className="dialog-actions">
              <button className="button button-quiet" onClick={() => setDialog(null)}>Cancel</button>
              <button className="button button-danger" onClick={() => deleteOrganisation(dialog.organisation)}>Delete organisation</button>
            </div>
          </section>
        </div>
      )}
    </main>
  )
}

function validateOrganisation(payload) {
  const errors = {}
  if (!payload.name) errors.name = 'Organisation name is required'
  if (!payload.address) errors.address = 'Address is required'
  if (!payload.hrContacts.length) errors.hrContacts = 'At least one HR contact is required'
  payload.hrContacts.forEach((contact, index) => {
    const prefix = `hrContacts[${index}]`
    if (!contact.firstName) errors[`${prefix}.firstName`] = 'First name is required'
    if (!contact.lastName) errors[`${prefix}.lastName`] = 'Last name is required'
    if (!contact.email) errors[`${prefix}.email`] = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) errors[`${prefix}.email`] = 'Enter a valid email address'
    if (!contact.contactNumber) errors[`${prefix}.contactNumber`] = 'Contact number is required'
    else if (!/^\+?[0-9]{10,15}$/.test(contact.contactNumber)) errors[`${prefix}.contactNumber`] = 'Use 10 to 15 digits, optionally prefixed by +'
  })
  return errors
}

function OrganisationDialog({ organisation, fieldErrors, saving, onClose, onSubmit, onAddContact, contactCount }) {
  const [contactRows, setContactRows] = useState(() => {
    const existing = organisation?.hrContacts || []
    return Array.from({ length: Math.max(contactCount, existing.length, 1) }, (_, index) => existing[index] || {})
  })

  function addContact() {
    setContactRows((rows) => [...rows, {}])
    onAddContact()
  }

  function removeContact(index) {
    if (contactRows.length <= 1) return
    setContactRows((rows) => rows.filter((_, rowIndex) => rowIndex !== index))
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="form-dialog" role="dialog" aria-modal="true" aria-labelledby="form-title">
        <div className="dialog-heading">
          <div><p className="eyebrow">{organisation ? 'PARTNER DETAILS' : 'NEW PARTNER'}</p><h2 id="form-title">{organisation ? 'Edit organisation' : 'Register organisation'}</h2></div>
          <button className="icon-button" onClick={onClose} aria-label="Close dialog">×</button>
        </div>
        <form onSubmit={onSubmit} noValidate>
          <label className="field">Organisation name<input name="name" defaultValue={organisation?.name || ''} autoFocus />{fieldErrors.name && <small>{fieldErrors.name}</small>}</label>
          <label className="field">Address<input name="address" defaultValue={organisation?.address || ''} />{fieldErrors.address && <small>{fieldErrors.address}</small>}</label>
          <div className="contacts-form-heading"><div><strong>HR contacts</strong><span>At least one contact is required</span></div><button type="button" className="button button-outline small-button" onClick={addContact}>＋ Add contact</button></div>
          {fieldErrors.hrContacts && <small>{fieldErrors.hrContacts}</small>}
          <div className="contact-rows">
            {contactRows.map((contact, index) => (
              <div className="contact-row" data-contact-row key={index}>
                <div className="contact-row-title"><strong>Contact {index + 1}</strong>{contactRows.length > 1 && <button type="button" onClick={() => removeContact(index)}>Remove</button>}</div>
                <div className="field-pair">
                  <label className="field">First name<input name={`hrContacts[${index}].firstName`} defaultValue={contact.firstName || ''} />{fieldErrors[`hrContacts[${index}].firstName`] && <small>{fieldErrors[`hrContacts[${index}].firstName`]}</small>}</label>
                  <label className="field">Last name<input name={`hrContacts[${index}].lastName`} defaultValue={contact.lastName || ''} />{fieldErrors[`hrContacts[${index}].lastName`] && <small>{fieldErrors[`hrContacts[${index}].lastName`]}</small>}</label>
                </div>
                <label className="field">Email<input type="email" name={`hrContacts[${index}].email`} defaultValue={contact.email || ''} />{fieldErrors[`hrContacts[${index}].email`] && <small>{fieldErrors[`hrContacts[${index}].email`]}</small>}</label>
                <label className="field">Phone<input type="tel" name={`hrContacts[${index}].contactNumber`} defaultValue={contact.contactNumber || ''} />{fieldErrors[`hrContacts[${index}].contactNumber`] && <small>{fieldErrors[`hrContacts[${index}].contactNumber`]}</small>}</label>
              </div>
            ))}
          </div>
          <div className="dialog-actions">
            <button type="button" className="button button-quiet" onClick={onClose}>Cancel</button>
            <button type="submit" className="button button-primary" disabled={saving}>{saving ? 'Saving…' : organisation ? 'Save changes' : 'Register organisation'}</button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default App
