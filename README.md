# Earthquake Explorer

A modern, high-performance web application for exploring and visualizing earthquake data from the USGS (United States Geological Survey). Built with React, TypeScript, and modern web technologies.

![Earthquake Explorer](https://img.shields.io/badge/React-19.2.0-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-blue) ![Vite](https://img.shields.io/badge/Vite-7.2.2-purple)

 # Features

-  Interactive Scatter Chart : Visualize earthquake data with customizable X and Y axes (magnitude, depth, coordinates, time)
-  Virtualized Data Table : High-performance table that handles thousands of rows smoothly using windowing
-  Advanced Filtering : Filter by magnitude, depth, date range, and location search
-  Real-time Synchronization : Chart and table stay in sync - click a point or row to highlight both
-  Smart Caching : Data is cached in localStorage for 1 hour to improve load times
-  Responsive Design : Works beautifully on desktop, tablet, and mobile devices
-  Modern UI : Clean, gradient-based design with smooth animations and transitions

 # Installation

 # Prerequisites

-  Node.js  (v18 or higher recommended)
-  npm  (v9 or higher) or  yarn 

  # Setup Steps

1.  Clone the repository  (or navigate to the project directory):

   cd path/to/project


2.  Install dependencies :

   npm install


3.  Start the development server :
   
   npm run dev


4.  Open your browser :
   Navigate to `http://localhost:5173` (or the port shown in the terminal)

The application will automatically fetch earthquake data from USGS on first load.

 # Running Instructions

  # Development Mode


npm run dev

Starts the Vite development server with hot module replacement (HMR). Changes to your code will be reflected immediately in the browser.

  # Production Build


npm run build

Creates an optimized production build in the `dist` directory. The build includes:
- Code minification
- Tree shaking
- Code splitting (React, Recharts, React Window, and other vendors are split into separate chunks)
- Asset optimization

  # Preview Production Build

npm run preview


Serves the production build locally for testing before deployment.

  # Linting

npm run lint


Runs ESLint to check for code quality issues and potential bugs.

 # External Dependencies

  # Production Dependencies

| Package              | Version  | Purpose                                                                               |
|----------------------|----------|---------------------------------------------------------------------------------------|
| react                | ^19.2.0  | Core React library for building UI components                                         |
| react-dom            | ^19.2.0  | React DOM renderer for web applications                                               |
| recharts             | ^3.4.1   | Charting library for interactive scatter plot visualization                           |
| react-window         | ^2.2.3   | Virtualized list rendering for smooth scrolling with large datasets                   |
| zustand              | ^5.0.8   | Lightweight state management for data, filters, and selection                         |
| papaparse            | ^5.5.3   | Fast CSV parser used to convert USGS CSV data into JSON                               |
| @types/papaparse     | ^5.5.0   | TypeScript types for papaparse                                                        |
| @types/react-window  | ^1.8.8   | TypeScript types for react-window                                                     |


  # Development Dependencies

| Package               | Purpose                                                                          |
|-----------------------|----------------------------------------------------------------------------------|
| vite                  | Next-generation build tool and dev server with fast HMR and optimized builds     |
| @vitejs/plugin-react  | Official Vite plugin for React support                                           |
| typescript            | TypeScript compiler for type safety                                              |
| typescript-eslint     | ESLint rules and tooling for TypeScript                                          |
| eslint                | Linting tool for catching bugs and enforcing code quality                        |
| tailwindcss           | Utility-first CSS framework for rapid UI development                             |
| autoprefixer          | PostCSS plugin that adds vendor prefixes automatically                           |
| postcss               | Tool for transforming CSS with plugins                                           |


 # Additional Features Implemented

  # 1.  Data Caching with LocalStorage 
   -  Why : Reduces load times on subsequent visits and minimizes API calls to USGS
   -  Implementation : Parsed JSON data is cached with a 1-hour expiration timestamp
   -  Location : `src/utils/fetchData.ts`

  # 2.  Virtualized Table Rendering 
   -  Why : Enables smooth performance with thousands of earthquake records by only rendering visible rows
   -  Implementation : Uses `react-window` to virtualize the table, rendering ~20-30 rows at a time regardless of dataset size
   -  Location : `src/components/DataTable.tsx`

  # 3.  Debounced Search Input 
   -  Why : Prevents excessive re-renders and filtering operations while the user is typing
   -  Implementation : Custom `useDebounce` hook delays filter updates by 300ms after typing stops
   -  Location : `src/components/FilterPanel.tsx`

  # 4.  Code Splitting with Lazy Loading 
   -  Why : Reduces initial bundle size and improves first load performance
   -  Implementation : `ChartPanel` and `DataTable` are lazy-loaded using React's `lazy()` and `Suspense`
   -  Location : `src/App.tsx`

  # 5.  Optimized Filtering Algorithm 
   -  Why : Handles large datasets efficiently without lag
   -  Implementation : Early returns, pre-computed lowercase search terms, and optimized filter logic
   -  Location : `src/utils/filterData.ts`

  # 6.  Dual State Management 
   -  Why : Provides flexibility - Zustand for lightweight state, Context for full object storage
   -  Implementation : Zustand store for IDs and filters, React Context for full Earthquake objects
   -  Location : `src/store/useStore.ts` and `src/context/SelectedContext.tsx`

  # 7.  Single Scrollbar Solution 
   -  Why : Eliminates confusing duplicate scrollbars in the virtualized table
   -  Implementation : Outer container handles scrolling, internal react-window scrollbar is hidden via CSS
   -  Location : `src/components/DataTable.tsx` and `src/index.css`

  # 8.  Manual Chunk Splitting 
   -  Why : Optimizes bundle sizes and enables better caching strategies
   -  Implementation : Vite configuration splits React, Recharts, React Window, and other vendors into separate chunks
   -  Location : `vite.config.ts`

 # How AI Tools Were Utilized

This project was developed with the assistance of AI coding tool (Github Copilot) throughout the development process. Here's how AI was used:

  # 1.  Initial Setup and Architecture 
   - AI helped set up the project structure with Vite, React, and TypeScript
   - Suggested optimal folder organization and component structure

  # 2.  Performance Optimization 
   - AI recommended implementing virtualization for the table when performance issues were identified
   - Suggested debouncing for search inputs to improve responsiveness
   - Recommended code splitting strategies to reduce bundle size

  # 3.  Error Resolution 
   - AI helped diagnose and fix TypeScript compilation errors
   - Resolved runtime errors like `toFixed is not a function` by identifying type conversion issues

  # 4.  Feature Implementation 
   - AI assisted in implementing the filtering system with proper state management
   - Helped design the caching strategy for localStorage
   - Suggested the dual state management approach (Zustand + Context)

  # 5.  UI/UX Enhancements 
   - AI provided suggestions for modern, gradient-based UI design
   - Suggested improvements for user feedback (loading states, error handling)

  # 6.  Code Quality 
   - AI helped ensure TypeScript type safety throughout the codebase
   - Suggested best practices for React hooks and component structure

  # 7.  Documentation 
   - AI helped structure this README 
   - Ensured documentation is comprehensive yet accessible

 # Project Structure

```
project/
├── src/
│   ├── components/
│   │   ├── ChartPanel.tsx      # Scatter chart visualization
│   │   ├── DataTable.tsx        # Virtualized data table
│   │   ├── FilterPanel.tsx      # Filter controls
│   │   ├── Footer.tsx          # App footer
│   │   └── Navbar.tsx           # Navigation (unused in current version)
│   ├── context/
│   │   └── SelectedContext.tsx # React Context for selected earthquake
│   ├── store/
│   │   └── useStore.ts          # Zustand global state store
│   ├── utils/
│   │   ├── fetchData.ts         # Data fetching and caching
│   │   └── filterData.ts        # Filtering and statistics utilities
│   ├── types.ts                 # TypeScript type definitions
│   ├── App.tsx                  # Main application component
│   └── index.css                # Global styles
├── public/                       # Static assets
├── package.json                  # Dependencies and scripts
├── vite.config.ts               # Vite configuration
├── tailwind.config.js           # Tailwind CSS configuration
├── tsconfig.json                # TypeScript configuration
└── README.md                    # This file
```

 # Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

 # Data Source

Earthquake data is fetched from the [USGS Earthquake Hazards Program](https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_month.csv), which provides the last 30 days of earthquake data in CSV format.
