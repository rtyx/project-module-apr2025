# Component Hierarchy Diagram

This diagram shows the React component hierarchy and page structure based on the actual Next.js App Router implementation.

```mermaid
graph TD
    %% Root Layout
    RootLayout[🏠 Root Layout<br/>app/layout.tsx]

    %% Providers
    Providers[🔧 Providers<br/>React Query, Mantine]

    %% Language Layout
    LangLayout[🌐 Language Layout<br/>app/\[lang\]/layout.tsx]
    LocaleProvider[🗣️ Locale Provider<br/>i18n context]

    %% App Shell
    AppShell[📱 App Shell Wrapper<br/>Navigation & layout]
    Sidebar[📋 Sidebar<br/>Navigation menu]
    LanguageSwitcher[🔄 Language Switcher<br/>German/English toggle]
    ThemeSwitcher[🌓 Theme Switcher<br/>Light/Dark mode]

    %% Page Components
    subgraph "Page Components"
        HomePage[🏡 Home Page<br/>app/\[lang\]/page.tsx]
        ArtworksPage[🎨 Artworks Page<br/>app/\[lang\]/artworks/page.tsx]
        ArtworkDetailPage[🖼️ Artwork Detail<br/>app/\[lang\]/artworks/\[id\]/page.tsx]
        PersonsPage[👥 Persons Page<br/>app/\[lang\]/persons/page.tsx]
        PersonDetailPage[👤 Person Detail<br/>app/\[lang\]/persons/\[id\]/page.tsx]
        FavoritesPage[⭐ Favorites Page<br/>app/\[lang\]/favorites/page.tsx]
    end

    %% Homepage Components
    subgraph "Homepage Components"
        HeroSection[🌟 Hero Section<br/>Welcome & intro]
        HeroImage[📸 Hero Image<br/>Featured artwork]
        ThemesGrid[🎯 Themes Grid<br/>Category navigation]
        FavoritesSection[💝 Favorites Section<br/>User favorites preview]
        FooterComponent[📄 Footer<br/>Site information]
    end

    %% Artwork Components
    subgraph "Artwork Components"
        ArtworkInfiniteList[📜 Artwork Infinite List<br/>Paginated artwork grid]
        ArtworkCard[🎨 Artwork Card<br/>Individual artwork item]
        ArtworkMasonry[🧱 Artwork Masonry<br/>Masonry grid layout]
        ArtworkTable[📊 Artwork Table<br/>Table view option]
        FiltersModal[🔍 Filters Modal<br/>Advanced filtering]
        SearchModal[🔎 Search Modal<br/>Global search interface]
    end

    %% Artwork Detail Components
    subgraph "Artwork Detail Components"
        ArtworkComposer[🎼 Artwork Composer<br/>Main detail container]
        IIIFViewer[🔍 IIIF Viewer<br/>High-resolution image viewer]
        IIIFViewerModal[🖼️ IIIF Viewer Modal<br/>Full-screen image view]
        ArtworkDetailAttribute[📝 Detail Attributes<br/>Metadata display]
        ArtworkProvenance[📜 Provenance<br/>Ownership history]
        ArtworkPeopleList[👥 People List<br/>Related persons]
        ArtworkContentDescriptions[📋 Content Descriptions<br/>Subject matter]
        RelatedMultimediaObjects[🎬 Related Media<br/>Additional media]
        ArtworkChatContainer[💬 Artwork Chat<br/>AI Q&A for artwork]
        FavoriteButton[⭐ Favorite Button<br/>Add to favorites]
    end

    %% Person Components
    subgraph "Person Components"
        PersonsInfiniteList[📋 Persons Infinite List<br/>Paginated persons grid]
        PersonsGrid[🗂️ Persons Grid<br/>Grid layout]
        PersonsTable[📊 Persons Table<br/>Table layout]
        PersonsFiltersModal[🔍 Persons Filters<br/>Person filtering]
        PersonComposer[👤 Person Composer<br/>Person detail container]
        PersonArtworksSection[🎨 Person Artworks<br/>Related artworks]
        PersonChatContainer[💬 Person Chat<br/>AI Q&A for person]
    end

    %% Filter Components
    subgraph "Filter Components"
        ViewSelector[👁️ View Selector<br/>Grid/Table toggle]
        PersonFilter[👤 Person Filter<br/>Filter by person]
        KeywordFilter[🔖 Keyword Filter<br/>Filter by keywords]
        ArtisticMovementFilter[🎭 Movement Filter<br/>Filter by art movement]
        YearRangeFilter[📅 Year Range Filter<br/>Date range filtering]
        ProvenanceStatusFilter[📜 Provenance Filter<br/>Provenance status]
    end

    %% Chip Components
    subgraph "Chip Components"
        PersonChip[👤 Person Chip<br/>Person tag]
        CategoriesChip[📂 Categories Chip<br/>Category tags]
        KeywordsChip[🔖 Keywords Chip<br/>Keyword tags]
        ArtisticMovementsChip[🎭 Movements Chip<br/>Movement tags]
        YearChip[📅 Year Chip<br/>Date tags]
        ProvenanceStatusesChip[📜 Provenance Chip<br/>Provenance tags]
        SearchChip[🔍 Search Chip<br/>Search term tags]
        FilterChip[🏷️ Filter Chip<br/>Generic filter tag]
    end

    %% Chat Components
    subgraph "Chat Components"
        ChatContainer[💬 Chat Container<br/>Base chat interface]
        MessageBubble[💭 Message Bubble<br/>Individual messages]
        ThreadViewport[🧵 Thread Viewport<br/>Message threading]
        TurnArticle[📄 Turn Article<br/>Message content]
        CitationsFootnotes[📚 Citations<br/>Source references]
    end

    %% Shared Components
    subgraph "Shared Components"
        Button[🔘 Button<br/>Reusable button]
        Skeletons[💀 Skeletons<br/>Loading states]
        CloudBackground[☁️ Cloud Background<br/>Visual effects]
    end

    %% Hierarchy Connections
    RootLayout --> Providers
    Providers --> LangLayout
    LangLayout --> LocaleProvider
    LocaleProvider --> AppShell

    AppShell --> Sidebar
    AppShell --> LanguageSwitcher
    AppShell --> ThemeSwitcher

    %% Page routing
    AppShell --> HomePage
    AppShell --> ArtworksPage
    AppShell --> ArtworkDetailPage
    AppShell --> PersonsPage
    AppShell --> PersonDetailPage
    AppShell --> FavoritesPage

    %% Homepage composition
    HomePage --> HeroSection
    HomePage --> ThemesGrid
    HomePage --> FavoritesSection
    HomePage --> FooterComponent
    HeroSection --> HeroImage

    %% Artworks page composition
    ArtworksPage --> ArtworkInfiniteList
    ArtworksPage --> FiltersModal
    ArtworksPage --> SearchModal
    ArtworkInfiniteList --> ArtworkCard
    ArtworkInfiniteList --> ArtworkMasonry
    ArtworkInfiniteList --> ArtworkTable

    %% Artwork detail composition
    ArtworkDetailPage --> ArtworkComposer
    ArtworkComposer --> IIIFViewer
    ArtworkComposer --> ArtworkDetailAttribute
    ArtworkComposer --> ArtworkProvenance
    ArtworkComposer --> ArtworkPeopleList
    ArtworkComposer --> ArtworkContentDescriptions
    ArtworkComposer --> RelatedMultimediaObjects
    ArtworkComposer --> ArtworkChatContainer
    ArtworkComposer --> FavoriteButton
    IIIFViewer --> IIIFViewerModal

    %% Persons page composition
    PersonsPage --> PersonsInfiniteList
    PersonsPage --> PersonsFiltersModal
    PersonsInfiniteList --> PersonsGrid
    PersonsInfiniteList --> PersonsTable

    %% Person detail composition
    PersonDetailPage --> PersonComposer
    PersonComposer --> PersonArtworksSection
    PersonComposer --> PersonChatContainer

    %% Filter connections
    FiltersModal --> PersonFilter
    FiltersModal --> KeywordFilter
    FiltersModal --> ArtisticMovementFilter
    FiltersModal --> YearRangeFilter
    FiltersModal --> ProvenanceStatusFilter
    FiltersModal --> ViewSelector

    %% Chip connections
    FiltersModal --> PersonChip
    FiltersModal --> CategoriesChip
    FiltersModal --> KeywordsChip
    FiltersModal --> ArtisticMovementsChip
    FiltersModal --> YearChip
    FiltersModal --> ProvenanceStatusesChip
    FiltersModal --> SearchChip

    %% Chat connections
    ArtworkChatContainer --> ChatContainer
    PersonChatContainer --> ChatContainer
    ChatContainer --> MessageBubble
    ChatContainer --> ThreadViewport
    ChatContainer --> TurnArticle
    ChatContainer --> CitationsFootnotes

    %% Shared component usage
    ArtworkCard --> Button
    PersonsGrid --> Button
    ArtworkInfiniteList --> Skeletons
    PersonsInfiniteList --> Skeletons
    HomePage --> CloudBackground

    %% Filter chip usage
    PersonFilter --> FilterChip
    KeywordFilter --> FilterChip
    ArtisticMovementFilter --> FilterChip

    %% Styling
    classDef layout fill:#e1f5fe
    classDef page fill:#e8f5e8
    classDef component fill:#fff3e0
    classDef filter fill:#f3e5f5
    classDef shared fill:#ffebee

    class RootLayout,Providers,LangLayout,LocaleProvider,AppShell layout
    class HomePage,ArtworksPage,ArtworkDetailPage,PersonsPage,PersonDetailPage,FavoritesPage page
    class ArtworkComposer,PersonComposer,ArtworkInfiniteList,PersonsInfiniteList,IIIFViewer,ChatContainer component
    class FiltersModal,PersonFilter,KeywordFilter,ArtisticMovementFilter,YearRangeFilter,ProvenanceStatusFilter filter
    class Button,Skeletons,CloudBackground,FilterChip shared
```

## Component Architecture Overview

### Layout Hierarchy

The application follows Next.js App Router conventions with nested layouts:

1. **Root Layout** (`app/layout.tsx`) - Provides global HTML structure and providers
2. **Language Layout** (`app/[lang]/layout.tsx`) - Handles internationalization routing
3. **App Shell** - Main navigation and layout wrapper

### Page Structure

Each main route has its dedicated page component:

- **Home Page** - Landing page with hero section and category navigation
- **Artworks Page** - Collection browsing with infinite scroll and filtering
- **Artwork Detail** - Individual artwork view with chat interface
- **Persons Page** - Artist/person browsing with search capabilities
- **Person Detail** - Individual person view with related artworks

### Component Categories

#### Data Display Components

- **Infinite Lists** - Virtualized scrolling for large datasets
- **Cards & Tables** - Multiple view options for content
- **Detail Composers** - Complex detail page layouts

#### Interactive Components

- **Chat Containers** - AI-powered Q&A interfaces
- **IIIF Viewer** - High-resolution image viewing
- **Filter Modals** - Advanced filtering interfaces

#### Navigation Components

- **Sidebar** - Main navigation menu
- **Language Switcher** - Internationalization controls
- **View Selectors** - Layout toggle controls

#### Filter & Search Components

- **Filter Components** - Specific filter types
- **Chip Components** - Active filter displays
- **Search Modal** - Global search interface

This component hierarchy supports a scalable, maintainable React application with clear separation of concerns and reusable component patterns.
