# DeepGuard - Deepfake Detection System

A professional, modern frontend application for detecting deepfakes and manipulated media across images, audio, and video formats. Built with React 19, Next.js 16, and Tailwind CSS with a cybersecurity-themed dark mode design.

## Features

### 🎯 Core Functionality
- **Multi-format Detection**: Upload and analyze images (.jpg, .jpeg, .png), audio (.wav, .mp3, .m4a), and video (.mp4, .avi, .mov)
- **Drag-and-drop Interface**: Intuitive file upload with preview support
- **Real-time Analysis**: Animated loading states during processing
- **Professional Results Dashboard**: Classification, confidence scoring, risk level indicators, and detailed analysis

### 🎨 Design Features
- **Cybersecurity Theme**: Dark mode with neon purple and cyan accents
- **Responsive Design**: Fully optimized for mobile, tablet, and desktop
- **Smooth Animations**: Framer Motion-ready architecture with CSS animations
- **Professional UI Components**: Reusable, modular components with consistent styling

### 📊 Pages Included
- **Home Page**: Hero section with feature showcase
- **Detection Page**: Main upload and analysis interface
- **About Page**: Technology overview and security information
- **Analytics Dashboard**: Real-time charts and statistics (frontend-only demo data)

## Project Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout with metadata
│   ├── globals.css         # Global styles with design tokens
│   ├── page.tsx            # Home page
│   ├── detect/
│   │   └── page.tsx        # Detection interface page
│   ├── about/
│   │   └── page.tsx        # About page
│   └── analytics/
│       └── page.tsx        # Analytics dashboard
├── components/
│   ├── Navbar.tsx          # Navigation component
│   ├── FileUpload.tsx      # Drag-drop file upload
│   ├── ResultsDisplay.tsx  # Detection results component
│   ├── CircularGauge.tsx   # Confidence gauge visualization
│   └── LoadingAnimation.tsx# Processing animation
├── services/
│   └── apiService.ts       # API integration layer
├── context/
│   └── DetectionContext.tsx # State management for detection history
└── lib/
    └── utils.ts            # Utility functions
```

## Getting Started

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd deepguard
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Configure the following variables:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   ```

4. **Run the development server**
   ```bash
   pnpm dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Backend API Integration

The frontend is designed to integrate with a FastAPI backend. The expected API endpoint is:

### Detect Endpoint
- **URL**: `POST /api/detect`
- **Content-Type**: `multipart/form-data`
- **Request Body**:
  ```
  file: File (image, audio, or video)
  ```

- **Response**:
  ```json
  {
    "classification": "Real" | "Fake",
    "confidence": 0-100,
    "riskLevel": "Low" | "Medium" | "High",
    "details": "Optional detailed analysis"
  }
  ```

### Demo Mode
The application includes a fallback demo mode that generates mock results when the backend is not available. This allows you to test the UI and functionality without a running backend server.

## Customization

### Design Tokens
Customize colors, spacing, and styling through:
- `app/globals.css`: Theme variables and utility classes
- `tailwind.config.ts`: Tailwind configuration
- CSS classes: Direct modification of component styling

### API Endpoints
Update the API base URL in `services/apiService.ts` and `app/detect/page.tsx` to point to your backend server.

### Component Styling
All components use Tailwind CSS with consistent dark mode design. Modify the `neon-glow`, `neon-border`, and other utility classes in globals.css for brand customization.

## Features Implementation Guide

### Adding New Detection Features
1. Create new component in `components/`
2. Add styling with Tailwind CSS
3. Integrate with `services/apiService.ts`
4. Add routing in app directory

### Extending Results Display
1. Modify `ResultsDisplay.tsx` to show additional metrics
2. Update API response handling in `apiService.ts`
3. Add new visualization components

### Analytics Enhancement
1. Create new chart components in `app/analytics/page.tsx`
2. Mock or connect real data sources
3. Update KPI cards with actual metrics

## Technologies Used

- **Frontend Framework**: Next.js 16 (App Router)
- **UI Library**: React 19.2
- **Styling**: Tailwind CSS 3.4
- **Charts**: Recharts
- **Icons**: Lucide React
- **Animations**: CSS animations with Tailwind
- **Forms**: React Hook Form + Zod
- **HTTP Client**: Fetch API

## Security Features

- **File Validation**: Client-side file type and size validation
- **Secure API Integration**: CORS-friendly API calls
- **Error Handling**: Comprehensive error handling and user feedback
- **Sensitive Data**: No sensitive data stored in localStorage (demo only)

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Performance Optimizations

- Lazy loading of components
- Image optimization with Next.js
- CSS-in-JS for dynamic animations
- Responsive image handling
- Optimized bundle size

## Deployment

### Vercel (Recommended)
```bash
vercel deploy
```

### Self-hosted
```bash
pnpm build
pnpm start
```

## Environment Variables

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Optional: Analytics/Monitoring
NEXT_PUBLIC_ANALYTICS_ID=your-analytics-id
```

## Troubleshooting

### API Connection Issues
- Ensure backend server is running on the configured URL
- Check CORS headers from backend
- Verify `NEXT_PUBLIC_API_URL` environment variable

### File Upload Not Working
- Check browser console for errors
- Verify file formats are supported
- Ensure backend accepts multipart/form-data

### Styling Issues
- Clear `.next` cache: `rm -rf .next`
- Restart development server
- Verify Tailwind configuration

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues, questions, or suggestions:
- Open an issue on GitHub
- Contact the development team

---

Built with ❤️ for cybersecurity professionals and content moderators.
