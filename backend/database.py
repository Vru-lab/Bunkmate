import os
from datetime import datetime, date
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
from pathlib import Path

load_dotenv(Path(__file__).resolve().parent / ".env")

MONGO_URL = os.environ.get("MONGO_URL")
DB_NAME = os.environ.get("DB_NAME", "roamly_db")

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]


def _convert_value(v):
    if isinstance(v, datetime):
        return v.isoformat()
    if isinstance(v, date):
        return v.isoformat()
    if isinstance(v, dict):
        return serialize_doc(v)
    if isinstance(v, list):
        return [_convert_value(i) for i in v]
    return v


def serialize_doc(doc):
    """Convert a mongo doc (or nested dict/list) into a JSON-safe dict.
    Removes _id, converts datetime/date to isoformat strings recursively."""
    if doc is None:
        return None
    if not isinstance(doc, dict):
        return doc
    out = {}
    for k, v in doc.items():
        if k == "_id":
            continue
        out[k] = _convert_value(v)
    return out


def serialize_list(docs):
    return [serialize_doc(d) for d in docs]
