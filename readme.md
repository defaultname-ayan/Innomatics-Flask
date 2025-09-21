# 📄 Resume Matcher API

An **AI-powered resume relevance evaluation system** with a **Flask backend** and **React frontend** that analyzes resumes against job descriptions, providing detailed scoring and intelligent feedback.

---

## 🚀 Features

- **AI-Powered Analysis** – Google Gemini AI for JD parsing & feedback (with offline fallbacks)  
- **Multi-Format Support** – PDF, DOCX, and TXT handling with robust error recovery  
- **Comprehensive Scoring** – Hard skill matching (40%) + semantic similarity (60%), configurable thresholds  
- **Full-Stack Architecture** – Flask REST API backend + React frontend, SQLite database, interactive dashboard  

---

## 🏗️ Architecture

### Backend Components

| Component       | File            | Description                                            |
|-----------------|-----------------|--------------------------------------------------------|
| Flask API       | `flask_app.py`  | REST endpoints for file upload, evaluation, retrieval  |
| Resume Parser   | `resume_parser.py` | Extracts structured data from resumes (multi-format) |
| Job Matcher     | `job_matcher.py` | Matching engine with BM25 + semantic similarity       |
| Database Layer  | `db.py`, `models.py` | SQLite persistence for history & results            |
| Configuration   | `config.py`     | Centralized settings & environment variables           |

### Frontend Components

| Technology    | Purpose                                   |
|---------------|-------------------------------------------|
| React 18      | Interactive UI with modern hooks          |
| Vite          | Fast build & dev tooling                  |
| Tailwind CSS  | Utility-first styling framework           |
| Framer Motion | Smooth animations and transitions         |
| Recharts      | Data visualization and analytics          |

---

## ⚙️ Installation

### Prerequisites
- Python **3.8+**  
- Node.js **16+**  
- Google Gemini API key *(optional, fallback available)*  

### Backend Setup
```bash
# Install Python dependencies
pip install -r requirements.txt

# Configure environment variables
echo "GEMINI_API_KEY=your_api_key_here" > .env

# Run Flask development server
python flask_app.py
Frontend Setup
bash
Copy code
# Install Node.js dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
🔌 API Endpoints
Core Operations
Endpoint	Method	Description
/api/health	GET	System health check & component status
/api/test	GET	Component testing suite
/api/upload-resume	POST	Upload & parse resume files
/api/evaluate	POST	Evaluate resume against JD
/api/history	GET	Retrieve evaluation history (paginated)
/api/statistics	GET	Fetch performance stats & analytics

🧑‍💻 Usage Examples
Upload Resume

bash
Copy code
curl -X POST -F "file=@resume.pdf" http://localhost:5000/api/upload-resume
Evaluate Resume

bash
Copy code
curl -X POST -H "Content-Type: application/json" \
-d '{"file_id":"resume123","job_description":"Python developer with Django experience"}' \
http://localhost:5000/api/evaluate
⚖️ Configuration
Scoring Algorithm
Hard Match (40%) – TF-IDF + BM25 exact/fuzzy skill match

Semantic Score (60%) – Sentence-transformer similarity

Verdict Classification:

High ≥ 75

Medium ≥ 50

Low < 50

File Limits
Max file size: 10MB

Formats: PDF, DOCX, TXT

Batch: Up to 20 resumes

Environment Variables
env
Copy code
GEMINI_API_KEY=your_gemini_api_key_here
🗄️ Database Schema
The SQLite DB stores evaluation results with:

Evaluation ID (Primary Key)

Job details (title, filename)

Scores (overall, hard match, semantic)

Skill analysis (matches, missing skills)

AI-generated feedback

Timestamps for tracking

📂 Project Structure
bash
Copy code
├── flask_app.py       # Main Flask app
├── app.py             # Streamlit alternative interface
├── resume_parser.py   # Resume parsing logic
├── job_matcher.py     # AI matching algorithms
├── models.py          # Database models
├── db.py              # Database config
├── config.py          # App settings
├── package.json       # Frontend dependencies
├── requirements.txt   # Python dependencies
└── uploads/           # File storage
✅ Running Tests
Use the /api/test endpoint for component validation:

Resume parser

Job matcher AI integration

Database connectivity

Gemini API status

🔧 Technical Highlights
AI Integration – Google Gemini 1.5 Flash (with regex fallbacks)

Performance – LRU caching + lazy model loading

Error Handling – Graceful degradation, robust file support, resilient DB

Security – File size/type validation, secure handling, unique filenames

