import os
from datetime import datetime, timedelta
from fastapi import HTTPException
import bcrypt
import jwt
from jwt import PyJWKClient
from app.config.settings import (
    JWT_SECRET,
    ALGORITHM,
    AUTH0_DOMAIN,
    AUTH0_AUDIENCE,
    ENV
)

# Initialize JWK Client
jwks_url = f"https://{AUTH0_DOMAIN}/.well-known/jwks.json"
jwk_client = None
if "dev-your-domain" not in AUTH0_DOMAIN:
    try:
        jwk_client = PyJWKClient(jwks_url)
    except Exception as e:
        print(f"Failed to initialize Auth0 JWK Client: {e}")

def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))

def _get_jwk_client():
    global jwk_client
    if jwk_client is None and AUTH0_DOMAIN and "dev-your-domain" not in AUTH0_DOMAIN:
        jwk_client = PyJWKClient(jwks_url)
    return jwk_client

def verify_auth0_token(token: str, audience: str = None) -> dict:
    if not token or not isinstance(token, str):
        raise HTTPException(status_code=401, detail="Missing authentication token")

    is_auth0_configured = bool(AUTH0_DOMAIN and "dev-your-domain" not in AUTH0_DOMAIN)

    if not is_auth0_configured:
        if ENV == "production":
            raise HTTPException(status_code=500, detail="Auth0 is not configured in production")
        if token == "mock_google_jwt_token":
            return {
                "sub": "google-oauth2|mock-google-sub-12345",
                "email": "google.mock@example.com",
                "email_verified": True,
                "name": "Google User (Mock)"
            }
        raise HTTPException(status_code=401, detail="Auth0 domain is not configured")

    client = _get_jwk_client()
    if not client:
        raise HTTPException(status_code=500, detail="JWK Client is not configured")

    try:
        signing_key = client.get_signing_key_from_jwt(token)
        decode_kwargs = {
            "algorithms": ["RS256"],
            "issuer": f"https://{AUTH0_DOMAIN}/",
        }
        if audience:
            decode_kwargs["audience"] = audience
        else:
            decode_kwargs["options"] = {"verify_aud": False}

        payload = jwt.decode(
            token,
            signing_key.key,
            **decode_kwargs
        )
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError as e:
        raise HTTPException(status_code=401, detail=f"Invalid token: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Authentication failed: {str(e)}")

def create_jwt_token(sub: str) -> str:
    expire = datetime.utcnow() + timedelta(days=7)
    payload = {
        "sub": sub,
        "exp": expire
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=ALGORITHM)
