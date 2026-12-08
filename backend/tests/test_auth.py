"""
Automated unit tests for Authentication & User Management.
Runs against an in-memory SQLite database to verify all business rules.
"""
import unittest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from fastapi import HTTPException

from app.database.base import Base
from app.models.user import User
from app.schemas.user import UserCreate, UserLogin
from app.api.auth import register, login, get_me
from app.api.deps import get_current_user
from app.core.security import verify_password


class TestAuthFlow(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        # In-memory SQLite for testing
        cls.engine = create_engine("sqlite:///:memory:", echo=False)
        cls.TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=cls.engine)
        Base.metadata.create_all(bind=cls.engine)

    def setUp(self):
        self.db = self.TestingSessionLocal()

    def tearDown(self):
        self.db.query(User).delete()
        self.db.commit()
        self.db.close()

    def test_registration_success(self):
        payload = UserCreate(
            username="arena_champion",
            email="champion@quest.org",
            password="strongpassword123",
        )
        token_res = register(user_in=payload, db=self.db)

        self.assertIsNotNone(token_res.access_token)
        self.assertEqual(token_res.user.username, "arena_champion")
        self.assertEqual(token_res.user.email, "champion@quest.org")
        self.assertEqual(token_res.user.level, 1)
        self.assertEqual(token_res.user.total_score, 0)

        # Verify hashed password in DB
        db_user = self.db.query(User).filter(User.username == "arena_champion").first()
        self.assertIsNotNone(db_user)
        self.assertNotEqual(db_user.password_hash, "strongpassword123")
        self.assertTrue(verify_password("strongpassword123", db_user.password_hash))

    def test_registration_duplicate_username(self):
        payload = UserCreate(
            username="shadow_coder",
            email="shadow1@quest.org",
            password="password123",
        )
        register(user_in=payload, db=self.db)

        duplicate = UserCreate(
            username="shadow_coder",
            email="shadow2@quest.org",
            password="password456",
        )
        with self.assertRaises(HTTPException) as ctx:
            register(user_in=duplicate, db=self.db)
        self.assertEqual(ctx.exception.status_code, 400)
        self.assertIn("Username is already registered", ctx.exception.detail)

    def test_registration_duplicate_email(self):
        payload = UserCreate(
            username="coder_alpha",
            email="alpha@quest.org",
            password="password123",
        )
        register(user_in=payload, db=self.db)

        duplicate = UserCreate(
            username="coder_beta",
            email="alpha@quest.org",
            password="password456",
        )
        with self.assertRaises(HTTPException) as ctx:
            register(user_in=duplicate, db=self.db)
        self.assertEqual(ctx.exception.status_code, 400)
        self.assertIn("Email address is already registered", ctx.exception.detail)

    def test_login_success_and_get_me(self):
        payload = UserCreate(
            username="speed_runner",
            email="runner@quest.org",
            password="runners_secret",
        )
        reg_res = register(user_in=payload, db=self.db)

        # Login with username
        login_payload = UserLogin(
            username="speed_runner",
            password="runners_secret",
        )
        login_res = login(login_in=login_payload, db=self.db)
        self.assertIsNotNone(login_res.access_token)
        self.assertEqual(login_res.user.username, "speed_runner")

        # Login with email
        login_email_payload = UserLogin(
            username="runner@quest.org",
            password="runners_secret",
        )
        login_email_res = login(login_in=login_email_payload, db=self.db)
        self.assertEqual(login_email_res.user.username, "speed_runner")

        # Test get_current_user dependency
        user = get_current_user(db=self.db, token=login_res.access_token)
        me_res = get_me(current_user=user)
        self.assertEqual(me_res.id, reg_res.user.id)
        self.assertEqual(me_res.level, 1)

    def test_login_invalid_credentials(self):
        login_payload = UserLogin(
            username="non_existent",
            password="wrong_password",
        )
        with self.assertRaises(HTTPException) as ctx:
            login(login_in=login_payload, db=self.db)
        self.assertEqual(ctx.exception.status_code, 401)


if __name__ == "__main__":
    unittest.main()
