#  TalentFlow

**TalentFlow** is a modern, interactive **hiring and candidate management platform** designed to simulate real-world recruitment workflows — including job posting, candidate tracking, assessments, and team collaboration — built with React, Vite, IndexedDB, and MSW for a fully client-side experience.

---

##  Project Highlights

-  **Modular Architecture** — clean separation between Jobs, Candidates, and Assessments.
-  **IndexedDB + MSW Mock API** — realistic client-side database with latency simulation.
-  **React + Context + Hooks** — modern React patterns for state and side-effect management.
-  **Smart Data Handling**
  - Paginated job listings with filters.
  - Virtualized candidate list for 1000+ entries.
  - Drag-and-drop Kanban for stage management.
-  **Assessment Builder** — create and preview structured evaluations.
-  **Modern UI/UX** — clean, dynamic design using Tailwind CSS.

---

##  Tech Stack

| Category        | Technologies Used |
|-----------------|-------------------|
| **Frontend**    | React 18, Vite, React Router DOM |
| **State Mgmt**  | React Context API, Custom Hooks |
| **Database**    | IndexedDB (via Dexie.js) |
| **Mock Backend**| MSW (Mock Service Worker) |
| **Styling**     | Tailwind CSS |
| **Visualization**| Recharts, Lucide Icons |
| **Misc. Tools** | MirageJS (optional), Faker.js, UUID |

---

##  Installation & Setup

### 1️ Clone the repository
```bash
git clone https://github.com/your-username/talentflow.git
cd talentflow
```

### 2️ Install dependencies
```bash
npm install
```

### 3️ Start the development server
```bash
npm run dev
```

By default, Vite will serve the app at:
👉 **http://localhost:5173**

### 4️ (Optional) Clear local DB and re-seed
If your IndexedDB gets corrupted or stale:
```js
indexedDB.deleteDatabase("talentflow");
```
Then refresh — it’ll auto-seed mock data for jobs, candidates, and assessments.

---

##  Folder Structure

```
talentflow/
talentflow/
│
├── public/
│   ├── index.html
│   ├── favicon.ico
│   └── manifest.json
│
├── src/
│   ├── api/
│   │   └──  msw/
│   │       ├── handlers/
│   │       │   ├── index.js
│   │       │   ├── jobsHandlers.js
│   │       │   ├── candidatesHandlers.js
│   │       │   └── assessmentsHandlers.js
│   │       └── browser.js        # MSW setup for mocking APIs
│   |
│   ├── assets/
│   │   ├── images/
│   │   └── icons/
│   |
│   ├── components/
│   │   ├── common/
│   │   │   ├── Loader.jsx
│   │   │   ├── Modal.jsx
│   │   │   └── EPagination.jsx
│   │   ├── HrDashboard/                     # We'll add Dashboard implementation here
│   │   ├── jobs/
│   │   │   ├── JobCard.jsx
│   │   │   ├── JobForm.jsx
│   │   │   └── JobList.jsx
│   │   ├── candidates/
│   │   │   ├── CandidateCard.jsx
|   |   |   |── AddNoteModal.jsx
│   │   │   ├── CandidateList.jsx
│   │   │   ├── CandidateTimeline.jsx
│   │   │   └── KanbanBoard.jsx
│   │   └── assessments/
│   │       ├── AssessmentPreview.jsx
│   │       └── AssessmentForm.jsx
│   |
│   ├── context/
│   │   ├── JobsContext.jsx
│   │   ├── CandidatesContext.jsx
│   │   └── AssessmentsContext.jsx
│   |
│   ├── data/
│   │   ├── seedData.js
│   │   └── db.js                      # IndexedDB setup (Dexie)
│   |
│   ├── hooks/
│   │   ├── useJobs.js
│   │   ├── useCandidates.js
│   │   ├── useAssessments.js
│   │   └── useToast.js
│   |
│   ├── pages/
│   │   ├── Jobs/
│   │   │   ├── JobsBoard.jsx
│   │   │   └── JobDetails.jsx
│   │   ├── Candidates/
│   │   │   ├── CandidatesPage.jsx
│   │   │   └── CandidateDetailsPage.jsx
│   │   │   └── CandidateProfile.jsx
│   │   ├── Assessments/
│   │   │   ├── AssessmentsPage.jsx
│   │   │   ├── AssessmentBuilderPage.jsx
│   │   │   └── AssessmentPreviewPage.jsx
│   │   ├── Dashboard.jsx
│   │   └── NotFound.jsx
│   |
│   ├── services/
│   │   ├── jobsService.jsx
│   │   ├── candidatesService.js
│   │   └── assessmentsService.jsx
│   |
│   ├── utils/
│   │   ├── debounce.js
│   │   └── mockUtils.js
│   |
│   ├── App.jsx
│   ├── main.jsx
│   ├── App.css
│   └── index.css
│
├── .gitignore
├── eslint.config.js
├── index.html
├── package-lock.json
├── package.json
├── README.md
└── vite.config.js   




```

---

##  Key Features by Module

###  Jobs
- Paginated and filterable job board
- Create/Edit jobs in modal with validation
- Archive/Unarchive support
- Drag-and-drop reordering
- Deep linking: `/jobs/:jobId`

###  Candidates
- Virtualized list (1000+ candidates)
- Search by name/email
- Filter by stage (Applied, Screen, Tech, etc.)
- Candidate profile route with timeline
- Kanban board for stage movement
- Notes with `@mentions` (mocked)

###  Assessments
- Assessment builder with multiple question types
- Real-time preview
- Job-specific assignments

---

##  Development Concepts

This project showcases:
- Modern React design patterns (`useReducer`, `useContext`, `useEffect` composition)
- Optimistic UI updates with rollback
- Data virtualization (for large datasets)
- Offline-first architecture with Dexie.js
- Mocked backend testing using MSW

---

##  Scripts

| Command | Description |
|----------|--------------|
| `npm run dev` | Start local development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Lint and format code |

---



##  Contributors

| Name | Role | GitHub |
|------|------|--------|
| Anjali Ojha | Full Stack Developer | [@OjHa-AnJaLi1903](https://github.com/OjHa-AnJaLi1903) |

---

##  Future Enhancements

-  Authentication and role-based access
-  Real backend integration (Express + MongoDB)
-  Advanced analytics dashboard
-  Real-time collaboration using sockets

---

##  License

This project is licensed under the **MIT License** — you’re free to use, modify, and distribute.

---

