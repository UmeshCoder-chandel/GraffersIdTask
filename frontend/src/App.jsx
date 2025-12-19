import React, { useEffect, useMemo, useState } from "react"
import CompanyForm from "./components/CompanyForm.jsx"
import CompanyList from "./components/CompanyList.jsx"
import CompanyProfile from "./components/CompanyProfile.jsx"
import Modal from "./components/Modal.jsx"

const API = ""

export default function App() {
  const [companies, setCompanies] = useState([])
  const [search, setSearch] = useState("")
  const [city, setCity] = useState("")
  const [selected, setSelected] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [showAdd, setShowAdd] = useState(false)
  const [companySort, setCompanySort] = useState("name")

  // Fetch companies when search, city, or refreshKey changes
  useEffect(() => {
    // Build query parameters
    const params = new URLSearchParams()
    if (search) params.set("q", search)
    if (city) params.set("city", city)
    
    // Fetch companies from API
    fetch(`${API}/api/companies?${params.toString()}`)
      .then(async (response) => {
        if (!response.ok) return []
        return response.json()
      })
      .then((data) => {
        // Ensure data is an array
        setCompanies(Array.isArray(data) ? data : [])
      })
      .catch(() => {
        // On error, set empty array
        setCompanies([])
      })
  }, [search, city, refreshKey])

  const handleAdded = () => {
    setRefreshKey((k) => k + 1)
    setShowAdd(false)
  }

  // Get unique cities from companies list
  const cities = useMemo(() => {
    const uniqueCities = new Set()
    companies.forEach((company) => uniqueCities.add(company.city))
    return Array.from(uniqueCities)
  }, [companies])

  // Sort companies based on selected sort option
  const sortedCompanies = useMemo(() => {
    const companiesCopy = [...companies]
    
    if (companySort === "name") {
      // Sort alphabetically by name
      companiesCopy.sort((a, b) => a.name.localeCompare(b.name))
    } else if (companySort === "rating") {
      // Sort by rating (highest first)
      companiesCopy.sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0))
    } else if (companySort === "location") {
      companiesCopy.sort((a, b) => a.location.localeCompare(b.location))
    } else {
      // Sort by date (newest first)
      companiesCopy.sort((a, b) => {
        const dateA = new Date(a.createdAt).getTime()
        const dateB = new Date(b.createdAt).getTime()
        return dateB - dateA
      })
    }
    
    return companiesCopy
  }, [companies, companySort])

  const findCompanies = () => {
    setRefreshKey((k) => k + 1)
  }

  return (
    <div className="container">
      <header className="topbar">
        <div className="brand">Review&<span className="accent">RATE</span></div>
        <div className="searchbar">
          <input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <button className="icon-btn">🔍</button>
        </div>
        <div className="auth-links">
          <button className="link">SignUp</button>
          <button className="link">Login</button>
        </div>
      </header>
      <div className="toolbar card">
        <div className="toolbar-left">
          <div className="field-group">
            <label>Select City</label>
            <div className="with-icon">
              <select value={city} onChange={(e) => setCity(e.target.value)}>
                <option value="">All cities</option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <span className="geo">📍</span>
            </div>
          </div>
          <button className="primary" onClick={findCompanies}>
            Find Company
          </button>
          <button className="primary alt" onClick={() => setShowAdd((v) => !v)}>
            + Add Company
          </button>
        </div>
        <div className="toolbar-right">
          <label>Sort</label>
          <select value={companySort} onChange={(e) => setCompanySort(e.target.value)}>
            <option value="name">Name</option>
            <option value="rating">Rating</option>
            <option value="location">Location</option>
            <option value="new">Newest</option>
          </select>
        </div>
      </div>
      {showAdd && (
        <Modal title="Add Company" onClose={() => setShowAdd(false)}>
          <CompanyForm api={API} onAdded={handleAdded} />
        </Modal>
      )}
      {!selected && (
        <div className="result-note">Result Found: {sortedCompanies.length}</div>
      )}
      {!selected && <CompanyList items={sortedCompanies} onSelect={setSelected} />}
      {selected && <CompanyProfile api={API} company={selected} onBack={() => setSelected(null)} />}
    </div>
  )
}
