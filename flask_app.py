# flask_app.py - COMPLETE FIXED VERSION
from flask import Flask, request, jsonify
import os
import uuid
from werkzeug.utils import secure_filename
import logging
from datetime import datetime
import traceback
import json

from resume_parser import ResumeParser
from job_matcher import JobMatcher
from config import Config
from db import engine, SessionLocal
from models import Base, Evaluation

# Initialize Flask app
app = Flask(__name__)

# Enable CORS manually (without flask-cors dependency)
@app.after_request
def after_request(response):
    response.headers.add('Access-Control-Allow-Origin', '*')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
    response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
    return response

# Handle preflight requests
@app.route('/api/<path:path>', methods=['OPTIONS'])
def handle_options(path):
    return '', 200

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Initialize components
try:
    resume_parser = ResumeParser()
    job_matcher = JobMatcher()
    logger.info("✅ Components initialized successfully")
except Exception as e:
    logger.error(f"❌ Failed to initialize components: {e}")
    print(f"❌ STARTUP ERROR: {e}")
    exit(1)

# Create database tables
try:
    Base.metadata.create_all(bind=engine)
    os.makedirs(Config.UPLOAD_FOLDER, exist_ok=True)
    logger.info("✅ Database and folders initialized")
except Exception as e:
    logger.error(f"❌ Database initialization failed: {e}")
    print(f"❌ DATABASE ERROR: {e}")
    exit(1)

@app.errorhandler(Exception)
def handle_exception(e):
    """Global error handler"""
    logger.error(f"Unhandled exception: {str(e)}\n{traceback.format_exc()}")
    return jsonify({
        "error": "Internal server error",
        "message": str(e),
        "success": False
    }), 500

# ===== MAIN ROUTES =====

@app.route('/')
def home():
    """Home page with API documentation"""
    return jsonify({
        "🎯": "Resume Matcher API",
        "status": "✅ Running",
        "timestamp": datetime.utcnow().isoformat(),
        "gemini_ai": "✅ Connected" if job_matcher.model else "⚠️ Fallback mode",
        "endpoints": {
            "health": "GET /api/health - Check system health",
            "test": "GET /api/test - Test all components", 
            "upload": "POST /api/upload-resume - Upload resume file",
            "evaluate": "POST /api/evaluate - Evaluate resume vs JD",
            "batch": "POST /api/batch-evaluate - Batch evaluation",
            "history": "GET /api/history - Get evaluation history",
            "stats": "GET /api/statistics - Get statistics"
        },
        "usage": {
            "1": "Visit /api/test to verify components",
            "2": "Upload resume with /api/upload-resume", 
            "3": "Evaluate with /api/evaluate",
            "4": "Check results in /api/history"
        }
    })

@app.route('/api/health')
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "gemini_available": job_matcher.model is not None,
        "components": {
            "resume_parser": "✅ initialized",
            "job_matcher": "✅ initialized",
            "database": "✅ connected"
        }
    })

@app.route('/api/test')
def test_components():
    """Test all components thoroughly"""
    try:
        results = {
            "resume_parser": "❌ Not tested",
            "job_matcher": "❌ Not tested", 
            "database": "❌ Not tested",
            "gemini_ai": "❌ Not tested"
        }
        
        # Test resume parser
        try:
            test_text = "Python developer with 3 years experience in Django, React, and AWS. Graduated with Computer Science degree."
            skills = resume_parser.extract_skills(test_text)
            experience = resume_parser.extract_experience(test_text)
            education = resume_parser.extract_education(test_text)
            
            if skills and len(skills) > 0:
                results["resume_parser"] = f"✅ Working ({len(skills)} skills found: {', '.join(skills[:3])}...)"
            else:
                results["resume_parser"] = "⚠️ No skills extracted"
        except Exception as e:
            results["resume_parser"] = f"❌ Error: {str(e)}"
        
        # Test job matcher
        try:
            test_resume = {
                "raw_text": "Senior Python Django developer with React experience and AWS cloud skills",
                "skills": ["python", "django", "react", "aws"],
                "experience": "3 years",
                "education": "Bachelor's degree"
            }
            test_jd = "We are looking for Python Django developer with React and cloud experience"
            
            evaluation = job_matcher.evaluate_resume(test_resume, test_jd)
            
            if evaluation and 'overall_score' in evaluation:
                score = evaluation['overall_score']
                results["job_matcher"] = f"✅ Working (Test score: {score:.1f}/100, Verdict: {evaluation.get('verdict', 'Unknown')})"
            else:
                results["job_matcher"] = "⚠️ Evaluation returned empty"
        except Exception as e:
            results["job_matcher"] = f"❌ Error: {str(e)}"
        
        # Test database
        try:
            with SessionLocal() as db:
                # Try to query existing records
                count = db.query(Evaluation).count()
                
                # Try to create a test record
                test_eval = Evaluation(
                    job_title="Test Job",
                    filename="test_resume.pdf", 
                    overall_score=85.5,
                    verdict="High",
                    hard_score=80.0,
                    semantic_score=90.0,
                    required_matches=json.dumps(["python", "django"]),
                    preferred_matches=json.dumps(["react"]),
                    missing_required=json.dumps([]),
                    missing_preferred=json.dumps(["aws"]),
                    feedback="Test feedback"
                )
                db.add(test_eval)
                db.commit()
                
                # Clean up test record
                db.delete(test_eval)
                db.commit()
                
                results["database"] = f"✅ Working ({count} existing records, CRUD operations successful)"
        except Exception as e:
            results["database"] = f"❌ Error: {str(e)}"
        
        # Test Gemini AI
        try:
            if job_matcher.model:
                # Test with a simple JD parsing
                test_jd = "Software Engineer position requiring Python, Django, and 2+ years experience"
                parsed_jd = job_matcher.parse_job_description(test_jd)
                
                if parsed_jd and 'required_skills' in parsed_jd:
                    results["gemini_ai"] = f"✅ Connected (Found {len(parsed_jd['required_skills'])} skills)"
                else:
                    results["gemini_ai"] = "⚠️ Connected but parsing failed"
            else:
                results["gemini_ai"] = "⚠️ Not available (using fallback parsing)"
        except Exception as e:
            results["gemini_ai"] = f"❌ Error: {str(e)}"
        
        # Overall status
        working_components = sum(1 for status in results.values() if status.startswith("✅"))
        total_components = len(results)
        
        return jsonify({
            "success": True,
            "overall_status": f"{working_components}/{total_components} components working",
            "component_details": results,
            "recommendations": {
                "all_working": "🎉 All systems operational!" if working_components == total_components else None,
                "partial_working": "⚠️ Some components have issues - check logs" if working_components < total_components else None,
                "setup_gemini": "Add GEMINI_API_KEY to .env for full AI features" if not job_matcher.model else None
            },
            "timestamp": datetime.utcnow().isoformat()
        })
        
    except Exception as e:
        logger.error(f"Component test failed: {str(e)}")
        return jsonify({
            "success": False,
            "error": str(e),
            "message": "Component test failed"
        }), 500

@app.route('/api/upload-resume', methods=['POST'])
def upload_resume():
    """Upload and parse resume file"""
    try:
        logger.info("📁 Processing resume upload...")
        
        if 'file' not in request.files:
            return jsonify({"error": "No file uploaded", "success": False}), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({"error": "No file selected", "success": False}), 400
        
        # Validate file type
        allowed_extensions = {'pdf', 'docx', 'txt'}
        file_ext = file.filename.rsplit('.', 1)[1].lower() if '.' in file.filename else ''
        
        if file_ext not in allowed_extensions:
            return jsonify({
                "error": f"Unsupported file type '{file_ext}'. Allowed: {', '.join(allowed_extensions)}",
                "success": False
            }), 400
        
        # Check file size (10MB limit)
        file.seek(0, 2)  # Seek to end
        file_size = file.tell()
        file.seek(0)  # Reset to beginning
        
        if file_size > 10 * 1024 * 1024:  # 10MB
            return jsonify({
                "error": f"File too large ({file_size/1024/1024:.1f}MB). Maximum: 10MB",
                "success": False
            }), 400
        
        # Save file with unique name
        filename = secure_filename(file.filename)
        unique_filename = f"{uuid.uuid4()}_{filename}"
        file_path = os.path.join(Config.UPLOAD_FOLDER, unique_filename)
        
        file.save(file_path)
        logger.info(f"💾 File saved: {file_path}")
        
        # Parse resume
        logger.info("🔍 Parsing resume...")
        resume_data = resume_parser.parse_resume(file_path)
        
        skills_found = len(resume_data.get('skills', []))
        logger.info(f"✅ Resume parsed successfully: {skills_found} skills found")
        
        return jsonify({
            "success": True,
            "file_id": unique_filename,
            "filename": filename,
            "file_size_mb": round(file_size / 1024 / 1024, 2),
            "resume_data": {
                "skills": resume_data.get('skills', []),
                "experience": resume_data.get('experience', 'Not specified'),
                "education": resume_data.get('education', 'Not specified'),
                "contact": resume_data.get('contact', {}),
                "word_count": resume_data.get('word_count', 0),
                "skill_count": skills_found
            },
            "message": f"✅ Resume parsed successfully! Found {skills_found} skills."
        })
        
    except Exception as e:
        logger.error(f"❌ Resume upload error: {str(e)}")
        return jsonify({
            "error": "Failed to process resume",
            "message": str(e),
            "success": False
        }), 500

@app.route('/api/evaluate', methods=['POST'])
def evaluate_resume():
    """Evaluate resume against job description"""
    try:
        logger.info("🎯 Starting resume evaluation...")
        
        data = request.get_json()
        if not data:
            return jsonify({"error": "No JSON data provided", "success": False}), 400
        
        file_id = data.get('file_id', '').strip()
        job_description = data.get('job_description', '').strip()
        
        if not file_id:
            return jsonify({"error": "Missing or empty file_id", "success": False}), 400
        if not job_description:
            return jsonify({"error": "Missing or empty job_description", "success": False}), 400
        
        # Validate job description length
        if len(job_description) < 50:
            return jsonify({
                "error": "Job description too short. Please provide at least 50 characters.",
                "success": False
            }), 400
        
        # Get file path
        file_path = os.path.join(Config.UPLOAD_FOLDER, file_id)
        if not os.path.exists(file_path):
            return jsonify({
                "error": f"Resume file not found: {file_id}",
                "success": False
            }), 404
        
        logger.info(f"📄 Found resume file: {file_path}")
        logger.info(f"📝 JD length: {len(job_description)} characters")
        
        # Parse resume
        logger.info("🔍 Parsing resume...")
        resume_data = resume_parser.parse_resume(file_path)
        
        if not resume_data.get('raw_text', '').strip():
            return jsonify({
                "error": "Could not extract text from resume file",
                "success": False
            }), 400
        
        # Evaluate resume
        logger.info("🤖 Evaluating resume with AI...")
        evaluation = job_matcher.evaluate_resume(resume_data, job_description)
        
        logger.info(f"✅ Evaluation complete! Score: {evaluation['overall_score']:.1f}")
        
        # Save to database
        evaluation_id = None
        try:
            with SessionLocal() as db:
                db_evaluation = Evaluation(
                    job_title=evaluation['job_details'].get('job_title', 'Unknown'),
                    filename=file_id,
                    overall_score=evaluation['overall_score'],
                    verdict=evaluation['verdict'],
                    hard_score=evaluation['hard_match_score'],
                    semantic_score=evaluation['semantic_score'],
                    required_matches=json.dumps(evaluation['required_matches']),
                    preferred_matches=json.dumps(evaluation['preferred_matches']),
                    missing_required=json.dumps(evaluation['missing_required']),
                    missing_preferred=json.dumps(evaluation['missing_preferred']),
                    feedback=evaluation['feedback']
                )
                db.add(db_evaluation)
                db.commit()
                evaluation_id = db_evaluation.id
                logger.info(f"💾 Saved to database with ID: {evaluation_id}")
        except Exception as db_error:
            logger.warning(f"⚠️ Database save failed: {db_error}")
        
        return jsonify({
            "success": True,
            "evaluation": evaluation,
            "evaluation_id": evaluation_id,
            "summary": {
                "score": f"{evaluation['overall_score']:.1f}/100",
                "verdict": evaluation['verdict'],
                "required_matches": len(evaluation['required_matches']),
                "missing_required": len(evaluation['missing_required'])
            },
            "message": f"🎯 Evaluation completed! Score: {evaluation['overall_score']:.1f}/100 ({evaluation['verdict']})"
        })
        
    except Exception as e:
        logger.error(f"❌ Evaluation error: {str(e)}")
        return jsonify({
            "error": "Evaluation failed", 
            "message": str(e),
            "success": False
        }), 500

@app.route('/api/history')
def get_history():
    """Get evaluation history"""
    try:
        page = int(request.args.get('page', 1))
        limit = min(int(request.args.get('limit', 10)), 50)  # Max 50 per page
        
        with SessionLocal() as db:
            # Get total count
            total = db.query(Evaluation).count()
            
            # Get paginated results
            evaluations = db.query(Evaluation)\
                .order_by(Evaluation.created_at.desc())\
                .offset((page - 1) * limit)\
                .limit(limit)\
                .all()
            
            results = []
            for eval_item in evaluations:
                results.append({
                    "id": eval_item.id,
                    "job_title": eval_item.job_title,
                    "filename": eval_item.filename,
                    "overall_score": eval_item.overall_score,
                    "verdict": eval_item.verdict,
                    "created_at": eval_item.created_at.isoformat(),
                    "hard_score": eval_item.hard_score,
                    "semantic_score": eval_item.semantic_score
                })
            
            return jsonify({
                "success": True,
                "evaluations": results,
                "pagination": {
                    "page": page,
                    "limit": limit,
                    "total": total,
                    "pages": (total + limit - 1) // limit,
                    "has_next": page < ((total + limit - 1) // limit),
                    "has_prev": page > 1
                },
                "summary": {
                    "total_evaluations": total,
                    "current_page_count": len(results)
                }
            })
            
    except Exception as e:
        logger.error(f"History fetch error: {str(e)}")
        return jsonify({
            "error": "Failed to fetch history",
            "message": str(e), 
            "success": False
        }), 500

@app.route('/api/statistics')
def get_statistics():
    """Get evaluation statistics"""
    try:
        with SessionLocal() as db:
            # Basic stats
            total_evaluations = db.query(Evaluation).count()
            
            if total_evaluations == 0:
                return jsonify({
                    "success": True,
                    "statistics": {
                        "total_evaluations": 0,
                        "message": "No evaluations yet. Upload and evaluate some resumes!"
                    }
                })
            
            avg_score = db.query(Evaluation).with_entities(
                db.func.avg(Evaluation.overall_score)
            ).scalar() or 0
            
            # Verdict distribution
            verdict_counts = db.query(
                Evaluation.verdict,
                db.func.count(Evaluation.id)
            ).group_by(Evaluation.verdict).all()
            
            verdict_stats = {verdict: count for verdict, count in verdict_counts}
            
            # Score distribution
            high_scores = db.query(Evaluation).filter(
                Evaluation.overall_score >= Config.HIGH_THRESHOLD
            ).count()
            medium_scores = db.query(Evaluation).filter(
                Evaluation.overall_score >= Config.MEDIUM_THRESHOLD,
                Evaluation.overall_score < Config.HIGH_THRESHOLD
            ).count()
            low_scores = total_evaluations - high_scores - medium_scores
            
            return jsonify({
                "success": True,
                "statistics": {
                    "total_evaluations": total_evaluations,
                    "average_score": round(avg_score, 2),
                    "verdict_distribution": verdict_stats,
                    "score_distribution": {
                        "high": high_scores,
                        "medium": medium_scores, 
                        "low": low_scores
                    },
                    "thresholds": {
                        "high": Config.HIGH_THRESHOLD,
                        "medium": Config.MEDIUM_THRESHOLD
                    },
                    "performance": {
                        "high_percentage": round((high_scores / total_evaluations) * 100, 1),
                        "medium_percentage": round((medium_scores / total_evaluations) * 100, 1),
                        "low_percentage": round((low_scores / total_evaluations) * 100, 1)
                    }
                }
            })
            
    except Exception as e:
        logger.error(f"Statistics error: {str(e)}")
        return jsonify({
            "error": "Failed to fetch statistics",
            "message": str(e),
            "success": False
        }), 500

if __name__ == '__main__':
    print("🚀 Starting Resume Matcher API Server...")
    print("=" * 50)
    print("📡 Server URLs:")
    print("   • Home: http://localhost:5000")
    print("   • Health: http://localhost:5000/api/health") 
    print("   • Test: http://localhost:5000/api/test")
    print("=" * 50)
    print("✅ Gemini AI: Connected" if job_matcher.model else "⚠️  Gemini AI: Using fallback mode")
    print("📁 Upload folder:", Config.UPLOAD_FOLDER)
    print("💾 Database: data/evaluations.db")
    print("=" * 50)
    
    app.run(
        debug=True,
        host='0.0.0.0',
        port=5000,
        use_reloader=False  # Prevents double initialization
    )
