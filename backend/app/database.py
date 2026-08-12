import mongoengine as me
from app.config import DATABASE_URL, DB_NAME

# Connect to MongoDB
me.connect(DB_NAME, host=DATABASE_URL)

# For compatibility with existing code
class Base:
    pass

# Provide a dummy session for compatibility (mongoengine doesn't need sessions)
class DummySession:
    def close(self):
        pass
    
    def remove(self):
        pass

SessionLocal = DummySession()

def init_db_session(app):
    """Initialize database session for Flask app."""
    
    @app.teardown_appcontext
    def remove_session(exception=None):
        pass
