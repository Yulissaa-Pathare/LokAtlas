"""Create the places table.

A migration is a recorded change to the database structure.
upgrade() applies it; downgrade() undoes it.
Run with:  alembic upgrade head

Revision ID: 0001
Revises: (none, this is the first)
"""

import geoalchemy2
import sqlalchemy as sa
from alembic import op

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # PostGIS adds the geography type and spatial functions to PostgreSQL.
    # The postgis Docker image usually has it already; this makes sure.
    op.execute("CREATE EXTENSION IF NOT EXISTS postgis")

    op.create_table(
        "places",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("slug", sa.Text(), nullable=False, unique=True),
        sa.Column("name", sa.Text(), nullable=False),
        sa.Column("category", sa.Text(), nullable=False),
        sa.Column(
            "location",
            # spatial_index=False here because we create the index explicitly below.
            geoalchemy2.Geography(geometry_type="POINT", srid=4326, spatial_index=False),
            nullable=False,
        ),
        sa.Column("blurb", sa.Text(), nullable=False),
        sa.Column("best_time", sa.Text()),
        sa.Column("story", sa.Text()),
        sa.Column("photo_url", sa.Text()),
        sa.Column("photo_credit", sa.Text()),
        sa.Column("source", sa.Text()),
        sa.Column("last_verified", sa.Date()),
        sa.CheckConstraint(
            "category IN ('sight', 'food', 'souvenir', 'culture')",
            name="places_category_check",
        ),
    )
    # GiST is the index type PostGIS uses for shapes and points.
    op.create_index(
        "idx_places_location", "places", ["location"], postgresql_using="gist"
    )


def downgrade() -> None:
    op.drop_index("idx_places_location", table_name="places")
    op.drop_table("places")
