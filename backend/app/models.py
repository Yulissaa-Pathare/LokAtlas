"""Database tables, written as Python classes (SQLAlchemy "models").

Matches CLAUDE.md section 7. Each class attribute is one column.
"""

from datetime import date

from geoalchemy2 import Geography
from sqlalchemy import CheckConstraint, Date, Index, Integer, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Place(Base):
    __tablename__ = "places"
    __table_args__ = (
        # The database itself refuses any other category, even if a bug in our code tries one.
        CheckConstraint(
            "category IN ('sight', 'food', 'souvenir', 'culture')",
            name="places_category_check",
        ),
        # A spatial (GiST) index makes "nearby" queries fast. Same name as in the migration.
        Index("idx_places_location", "location", postgresql_using="gist"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    slug: Mapped[str] = mapped_column(Text, unique=True, nullable=False)
    name: Mapped[str] = mapped_column(Text, nullable=False)
    category: Mapped[str] = mapped_column(Text, nullable=False)
    # A point on the Earth, in GPS coordinates (SRID 4326).
    # spatial_index=False because we declare the index ourselves in __table_args__.
    location = mapped_column(
        Geography(geometry_type="POINT", srid=4326, spatial_index=False), nullable=False
    )
    blurb: Mapped[str] = mapped_column(Text, nullable=False)
    best_time: Mapped[str | None] = mapped_column(Text)
    story: Mapped[str | None] = mapped_column(Text)
    photo_url: Mapped[str | None] = mapped_column(Text)
    photo_credit: Mapped[str | None] = mapped_column(Text)
    source: Mapped[str | None] = mapped_column(Text)
    last_verified: Mapped[date | None] = mapped_column(Date)
