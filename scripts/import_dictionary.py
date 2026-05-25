"""Import vsl-4362.csv into backend/signbridge.db.

Usage (from project root):
    python scripts/import_dictionary.py --csv data/dictionary/vsl-4362.csv
"""
import argparse
import os
import re
import sys

BATCH_SIZE = 500


def main():
    parser = argparse.ArgumentParser(description="Import VSL dictionary CSV into SQLite.")
    parser.add_argument("--csv", required=True, help="Path to vsl-4362.csv")
    args = parser.parse_args()

    # Resolve to absolute path BEFORE chdir so the path stays valid.
    csv_path = os.path.abspath(args.csv)

    if not os.path.isfile(csv_path):
        print(f"Error: CSV not found at {csv_path}. Place vsl-4362.csv at data/dictionary/ before importing.")
        sys.exit(1)

    # chdir into backend/ so the relative sqlite:///signbridge.db resolves there.
    HERE = os.path.dirname(os.path.abspath(__file__))
    BACKEND_DIR = os.path.normpath(os.path.join(HERE, '..', 'backend'))
    sys.path.insert(0, BACKEND_DIR)
    os.chdir(BACKEND_DIR)

    # Import AFTER chdir so module-level engine creation uses the right CWD.
    import pandas as pd
    from db.database import SessionLocal, create_tables
    from db.models import Sign

    create_tables()

    df = pd.read_csv(csv_path, keep_default_na=False)
    session = SessionLocal()

    try:
        for i, row in df.iterrows():
            row_slug = row['slug']
            row_vn_text = row['vietnameseText']
            row_category = row['category']
            row_keywords = row['keywords']
            row_video_key = row['videoKey']
            row_video_url = row['videoUrl']
            row_status = row['status']

            # Parse region from videoKey suffix: e.g. D0001N.mp4 → 'N'
            m = re.search(r'([BTN])\.mp4$', row_video_key)
            region = m.group(1) if m else None

            existing = session.query(Sign).filter_by(slug=row_slug).first()
            if existing:
                existing.vietnamese_text = row_vn_text
                existing.category = row_category
                existing.keywords = row_keywords
                existing.video_key = row_video_key
                existing.video_url = row_video_url
                existing.region = region
                existing.status = row_status
            else:
                session.add(Sign(
                    slug=row_slug,
                    vietnamese_text=row_vn_text,
                    category=row_category,
                    keywords=row_keywords,
                    video_key=row_video_key,
                    video_url=row_video_url,
                    region=region,
                    status=row_status,
                ))

            # Flush every BATCH_SIZE rows to bound memory.
            if (i + 1) % BATCH_SIZE == 0:
                session.flush()
                session.commit()

        session.commit()

        # Summary counts.
        from sqlalchemy import text, func
        with session.bind.connect() as c:
            total = c.execute(text("SELECT COUNT(*) FROM signs")).scalar()
            region_b = c.execute(text("SELECT COUNT(*) FROM signs WHERE region='B'")).scalar()
            region_t = c.execute(text("SELECT COUNT(*) FROM signs WHERE region='T'")).scalar()
            region_n = c.execute(text("SELECT COUNT(*) FROM signs WHERE region='N'")).scalar()
            region_null = c.execute(text("SELECT COUNT(*) FROM signs WHERE region IS NULL")).scalar()
            unique_vn = c.execute(text("SELECT COUNT(DISTINCT vietnamese_text) FROM signs")).scalar()

        print("Import complete.")
        print(f"  Total rows: {total}")
        print(f"  Region B: {region_b}")
        print(f"  Region T: {region_t}")
        print(f"  Region N: {region_n}")
        print(f"  Region NULL: {region_null}")
        print(f"  Unique vietnameseText: {unique_vn}")

    finally:
        session.close()


if __name__ == "__main__":
    main()
