import { useEffect, useState } from "react";
import seanceService from "../services/seanceService";
import enseignantService from "../services/enseignantService";
import salleService from "../services/salleService";

export default function SeancePage() {
  const [seances, setSeances] = useState([]);
  const [enseignants, setEnseignants] = useState([]);
  const [salles, setSalles] = useState([]);

  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    date: "",
    heuredebut: "",
    heurefin: "",
    matiere: "",
    classe: "",
    mention: "",
    immatricule: "",
    idsalle: ""
  });

  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    loadData();
    loadOptions();
  }, []);

  const loadData = () => {
    seanceService.getAll().then(res => setSeances(res.data)).catch(err => console.error(err));
  };

  const loadOptions = () => {
    enseignantService.getAll().then(res => setEnseignants(res.data));
    salleService.getAll().then(res => setSalles(res.data));
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm({ date:"", heuredebut:"", heurefin:"",matiere:"", classe:"", mention:"", immatricule:"", idsalle:"" });
    setShowModal(true);
  };

  const openEditModal = (s) => {
    setEditingId(s.idseance);
    setForm({
      date: s.date,
      heuredebut: s.heuredebut,
      heurefin: s.heurefin,
      matiere: s.matiere,
      classe: s.classe,
      mention: s.mention,
      immatricule: s.immatricule,
      idsalle: s.idsalle
    });
    
    setShowModal(true);
  };

  const deleteRow = (id) => {
    if(window.confirm("Supprimer cette séance ?")) seanceService.delete(id).then(loadData);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validation stricte
    if (!form.date || !form.heuredebut || !form.heurefin ||!form.matiere || !form.classe || !form.mention ||
        !form.immatricule || !form.idsalle) {
      alert("Tous les champs sont obligatoires et doivent être valides");
      return;
    }

    const payload = {
      date: form.date,
      heuredebut: form.heuredebut,
      heurefin: form.heurefin,
      matiere: form.matiere,
      classe: form.classe,
      mention: form.mention,
      immatricule: form.immatricule,
      idsalle: parseInt(form.idsalle)
    };

    console.log("Payload Seance:", payload); // Debug

    if (editingId) {
      seanceService.update(editingId, payload).then(() => { loadData(); setShowModal(false); })
        .catch(err => alert("Erreur lors de la modification : " + err.response.data.error));
    } else {
      seanceService.create(payload).then(() => { loadData(); setShowModal(false); })
        .catch(err => alert("Erreur lors de l'ajout : " + err.response.data.error));
    }
  };

  const filtered = seances.filter(s =>
    (s.idseance + " " + s.date + " " + s.heuredebut).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h2>Gestion des Séances</h2>
      {/* ------<button onClick={openAddModal}>➕ Ajouter</button> ------ */}
      <input placeholder="Rechercher..." style={{ marginLeft:10 }} onChange={e => setSearch(e.target.value)} />

      <table border="1" width="100%" style={{ marginTop:15 }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Date</th>
            <th>Heure Début</th>
            <th>Heure Fin</th>
            <th>Matière</th>
            <th>Classe</th>
            <th>Mention</th>
            <th>Enseignant</th>
            <th>Salle</th>
            {/* ----<th>Actions</th>----- */}
          </tr>
        </thead>
        <tbody>
  {filtered.map(s => (
    <tr key={s.idseance}>
      <td>{s.idseance}</td>
      <td>{s.date}</td>
      <td>{s.heuredebut}</td>
      <td>{s.heurefin}</td>
      <td>{s.matiere}</td>
      <td>{s.classe}</td>
      <td>{s.mention}</td>
      <td>{s.immatricule}</td>
      <td>{s.idsalle}</td>
      {/* -----------<td>
        <button onClick={() => openEditModal(s)}>✏️</button>
        <button onClick={() => deleteRow(s.idseance)}>🗑️</button>
      </td>---------- */}
    </tr>
  ))}
</tbody>
      </table>

      {showModal && (
        <div style={modalOverlayStyle}>
          <div style={modalStyle}>
            <h3>{editingId ? "Modifier séance" : "Ajouter une séance"}</h3>
            <form onSubmit={handleSubmit}>
              <input type="date" value={form.date} onChange={e => setForm({...form, date:e.target.value})} required />
              <input type="time" value={form.heuredebut} onChange={e => setForm({...form, heuredebut:e.target.value})} required />
              <input type="time" value={form.heurefin} onChange={e => setForm({...form, heurefin:e.target.value})} required />

              <input 
                placeholder="Matiere"
                value={form.matiere}
                onChange={(e) => setForm({...form,matiere: e.target.value })}
              />

              <input 
                placeholder="Classe"
                value={form.classe}
                onChange={(e) => setForm({...form,classe: e.target.value })}
              />

              <input 
                placeholder="Mention"
                value={form.mention}
                onChange={(e) => setForm({...form,mention: e.target.value })}
              />

              <select value={form.immatricule} onChange={e => setForm({...form, immatricule:e.target.value})} required>
                <option value="">--Choisir Enseignant--</option>
                {enseignants.map(e => <option key={e.immatricule} value={e.immatricule}>{e.nom}</option>)}
              </select>

              <select value={form.idsalle} onChange={e => setForm({...form, idsalle:e.target.value})} required>
                <option value="">--Choisir Salle--</option>
                {salles.map(s => <option key={s.idsalle} value={s.idsalle}>{s.nomsalle}</option>)}
              </select>

              <button type="submit" style={{ marginRight:10 }}>{editingId ? "Modifier" : "Ajouter"}</button>
              <button type="button" onClick={() => setShowModal(false)}>Annuler</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const modalOverlayStyle = { position:"fixed", inset:0, background:"rgba(0,0,0,0.4)", display:"flex", justifyContent:"center", alignItems:"center", zIndex:1000 };
const modalStyle = { background:"white", padding:20, borderRadius:8, width:"400px", boxShadow:"0 5px 10px rgba(0,0,0,0.3)" };
