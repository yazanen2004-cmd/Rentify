import uuid
from app.db.database import SessionLocal
from app.models.user import User
from app.models.listing import Listing
from app.models.listing_image import ListingImage
from app.core.security import hash_password

def create_test_data():
    db = SessionLocal()
    try:
        # 1. Create a User
        user = db.query(User).filter_by(email="host@example.com").first()
        if not user:
            user = User(
                email="host@example.com",
                hashed_password=hash_password("password123"),
                name="Test Host",
                verification_status="verified",
                role="host"
            )
            db.add(user)
            db.commit()
            db.refresh(user)
            print(f"Created user: {user.id}")
        else:
            print(f"User already exists: {user.id}")

        # 2. Create a Listing
        # Amman: 31.9454, 35.9284
        wkt_point = f"SRID=4326;POINT(35.9284 31.9454)"
        listing = Listing(
            host_id=user.id,
            title={"en": "Modern Apartment in Amman", "ar": "شقة مودرن في عمان"},
            description={"en": "Great view and super clean.", "ar": "إطلالة رائعة ونظافة ممتازة."},
            property_type="apartment",
            bedrooms=2,
            bathrooms=1,
            max_guests=4,
            price_per_night=50.0,
            currency="JOD",
            location=wkt_point,
            city="Amman",
            country="JO",
            is_active=True
        )
        db.add(listing)
        db.commit()
        db.refresh(listing)
        print(f"Created listing: {listing.id}")

        # 3. Create a Listing Image
        image = ListingImage(
            listing_id=listing.id,
            url="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267",
            storage_key="test/room1.jpg",
            is_cover=True
        )
        db.add(image)
        db.commit()
        print(f"Created image for listing: {listing.id}")

    except Exception as e:
        print(f"Error: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    create_test_data()
