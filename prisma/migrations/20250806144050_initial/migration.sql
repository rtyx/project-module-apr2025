-- CreateTable
CREATE TABLE "Artwork" (
    "id" INTEGER NOT NULL,
    "title" TEXT,
    "alternativeTitles" TEXT,
    "technique" TEXT,
    "dimensions" TEXT,
    "inventoryKey" TEXT,
    "credit" TEXT,
    "editionNr" TEXT,
    "edition" TEXT,
    "acquisitionYear" TEXT,
    "category" TEXT,
    "systematics" TEXT,
    "dateFrom" INTEGER,
    "multimediaReference" TEXT,
    "duration" TEXT,
    "date" TEXT,
    "keywords" TEXT[],
    "movements" TEXT[],
    "place" TEXT,
    "imageUrl" TEXT,
    "persons" INTEGER[],
    "checked" BOOLEAN,
    "personsDisplay" TEXT,

    CONSTRAINT "Artwork_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Artist" (
    "id" INTEGER NOT NULL,
    "first" TEXT,
    "name" TEXT,
    "birthPrefix" TEXT,
    "birthDate" TEXT,
    "birthPlace" TEXT,
    "birthCountry" TEXT,
    "deathPrefix" TEXT,
    "deathDate" TEXT,
    "deathPlace" TEXT,
    "deathCountry" TEXT,
    "lifeDataCombined" TEXT,
    "nationality" TEXT,
    "currentLocation" TEXT,
    "gender" TEXT,
    "type" TEXT,

    CONSTRAINT "Artist_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Category" (
    "name" TEXT NOT NULL,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("name")
);

-- CreateTable
CREATE TABLE "Keyword" (
    "name" TEXT NOT NULL,

    CONSTRAINT "Keyword_pkey" PRIMARY KEY ("name")
);

-- CreateTable
CREATE TABLE "Movement" (
    "name" TEXT NOT NULL,

    CONSTRAINT "Movement_pkey" PRIMARY KEY ("name")
);
