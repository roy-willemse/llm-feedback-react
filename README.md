# shell-gen-ai-frontend

repo-team-owner: @sede-enterprise/teams/shell-gen-ai-admins

created-by: Roy Willemse (R.Willemse@shell.com)

## Overview

This React application collects structured user feedback to continuously improve RAG-powered large language models trained on Shell’s knowledge base. It enables side-by-side answer generation, model ranking, and granular evaluation so that model and retrieval quality can be measured and iterated over time.

## Goals

- Provide an intuitive chat experience that can stream multiple model answers per question
- Gather human-in-the-loop feedback for each answer (rating, accuracy, hallucination, completeness)
- Rank model answers and capture whether retrieved documents were helpful
- Capture an optional golden answer to guide model training/evaluation

## Key Features

- Multiple streaming answers per question using Server-Sent Events (SSE)
- Model ranking (1 = best) across all answers in a question
- Per-answer evaluation: overall sentiment, accuracy, hallucination, completeness, and free-text notes
- Modern, responsive UI using MUI

## Architecture at a glance

- React 19 + Vite
- State management with Redux Toolkit
- UI: MUI, notistack
- Streaming: `@microsoft/fetch-event-source` (OpenAI-compatible SSE)

The chat flow is implemented in `src/hooks/useChat.ts` and `src/store/chatSlice.ts`. answer generation streams from an LLM endpoint. Feedback is collected client-side via `src/components/AnswerFeedback` and currently logged to the console pending backend integration.

## Getting started

Prerequisites:

- Node.js 20 LTS (recommended)
- npm 10+

Install and run:

```bash
npm i
npm run dev
```

build:

```bash
npm i
npm run build      # production build
cd ./dist # output build folder
```

## Project structure

- `src/components` – Reusable UI components
- `src/hooks` – Custom hooks
- `src/store` – Redux slices
- `src/pages` – route views
- `src/types` – shared TypeScript types

## State Management with Redux Toolkit

This application uses Redux Toolkit as its primary state management solution. All application state is centralized in the Redux store, providing predictable state updates and excellent developer experience.

### Store Architecture

The store is configured in `src/store/index.ts` and consists of five slices:

#### 1. Chat Slice (`chatSlice.ts`)

Manages all chat-related state including conversations, questions, answers, and models. This is the largest slice and handles:

- Conversation management (create, fetch, update, delete)
- Question and answer lifecycle
- Real-time streaming answers via Server-Sent Events
- Model management and selection
- Feedback submission for questions and conversations

Key async thunks:

- `fetchModels` – Retrieves available AI models
- `fetchChatConversations` – Loads user conversation history
- `createConversation` – Creates new conversation
- `streamAnswer` – Handles SSE streaming for real-time answer generation
- `submitQuestionFeedback` – Submits user feedback for individual questions
- `submitConversationFeedback` – Submits feedback for entire conversations

#### 2. User Slice (`userSlice.ts`)

Handles authentication and user data:

- User login and authentication state
- Access token management
- User profile data (email, initials)
- Intended destination routing for protected routes

Key async thunks:

- `fetchUserData` – Refreshes user session
- `loginUser` – Authenticates user credentials

#### 3. Document Slice (`documentSlice.ts`)

Manages document library state for RAG document selection

#### 4. Notification Slice (`notificationSlice.ts`)

Centralized notification system using notistack for displaying toast messages and error handling

#### 5. Theme Slice (`themeSlice.ts`)

Manages light/dark theme preference with persistence using redux-persist

### Typed Hooks

The application uses typed Redux hooks for type-safe state access and dispatch:

```typescript
import { useAppDispatch, useAppSelector } from "../store/hooks";

const dispatch = useAppDispatch();
const user = useAppSelector((state) => state.user.data);
```

These hooks are defined in `src/store/hooks.ts` and provide full TypeScript inference for the entire store structure.

### Redux Persist

Theme preferences are persisted to localStorage using redux-persist, ensuring user theme selection survives page refreshes. The configuration is minimal and only persists the theme slice.

### Best Practices for Contributors

When working with the Redux store:

1. **Use typed hooks**: Always use `useAppDispatch` and `useAppSelector` instead of plain Redux hooks
2. **Async operations**: Use `createAsyncThunk` for all async operations (API calls, SSE streams)
3. **State normalization**: Keep related data together in the same slice
4. **Immutable updates**: Redux Toolkit uses Immer internally, allowing "mutable" syntax that produces immutable updates
5. **Error handling**: Use the notification slice helpers (`logErrorHelper`, `showNotificationHelper`) for consistent error messaging
6. **Type safety**: Export and use TypeScript types from slices for consistency

### Adding New Slice

To add new slice to the application:

1. Create a new slice file in `src/store/`
2. Define the slice interface and initial state
3. Create reducers for synchronous updates
4. Create async thunks for API calls
5. Add the slice to `src/store/index.ts`
6. Update `RootState` type automatically through inference

## Material-UI (MUI) Component Library

This application uses Material-UI v7 as its component library, providing a comprehensive set of accessible, customizable React components.

### Theme Configuration

Custom themes are defined in `src/theme.ts` with both light and dark mode support. The theme system includes:

#### Custom Color Palette

Beyond standard MUI palette colors, the application extends the palette with:

- `modelBadge` – Custom color for model badges
- `scrollbar` – Custom scrollbar styling colors

Theme colors follow Shell's brand guidelines with yellow primary (`#EAB307`) and blue secondary (`#1E40AF`).

#### Dark Mode

Dark mode uses color scheme with:

- Background: `#0D1117` (default), `#161B22` (paper)
- Text: `#F0F6FC` (primary), `#8B949E` (secondary)
- Proper contrast ratios for accessibility

### Using MUI Components

#### The sx Prop

The application extensively uses MUI's `sx` prop for styling, which provides:

- Theme-aware styling with access to `theme.palette`, `theme.spacing`, etc.
- Type-safe CSS property definitions
- Responsive breakpoint syntax
- Pseudo-selectors and nested styling

Example here:

```typescript
<Box
  sx={{
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    p: 2,
    cursor: "pointer",
  }}
>
```

#### Theme Access in Components

Access theme values directly in sx prop:

```typescript
sx={{
  backgroundColor: (theme) => theme.palette.background.paper,
  color: (theme) => theme.palette.text.primary,
  border: (theme) => `1px solid ${theme.palette.divider}`,
}}
```

#### Component Organization

MUI components are imported at the top of each file:

```typescript
import { Box, Typography, Tooltip, Stack } from "@mui/material";
import { IconName } from "@mui/icons-material";
```

### Styled Components

Some components use MUI's styled API for reusable styled components (e.g., `ChatContainer/styled.ts`, `ChatInput/styled.ts`). This approach is used when:

- Multiple components need the same styling
- Complex styling logic is required
- Component composition is needed

### Best Practices for Contributors

When working with MUI:

1. **Use sx prop**: Prefer `sx` prop over inline styles or styled-components for simple styling
2. **Theme consistency**: Always use theme values instead of hardcoded colors
3. **Responsive design**: Utilize MUI's breakpoint system for responsive layouts
4. **Accessibility**: MUI components are accessible by default; maintain this by using semantic HTML and proper ARIA attributes
5. **Icon imports**: Import only the icons you need to minimize bundle size
6. **Custom components**: When creating custom styled components, extend existing MUI components when possible
7. **Type safety**: TypeScript provides full type inference for MUI props and sx values

## Route Protection Architecture

The application implements route protection to ensure secure access to protected resources through a wrapper component pattern.

### Route Organization

Routes are architecturally split into two categories:

- **Public routes**: `/login` - accessible without authentication
- **Protected routes**: All other routes require valid authentication

This separation is implemented in `src/App.tsx` where the login route is handled separately from protected routes wrapped in `ProtectedRoute`.

### Protection Pattern

The route protection system uses:

- `LoginRedirect` component to manage authentication state and redirects
- `ProtectedRoute` wrapper component to guard all non-login routes
- Integration with the Redux user slice for authentication state (see State Management section)

## API Client Architecture

The application uses a centralized HTTP client architecture built on Axios with automatic authentication and error handling.

### Centralized Axios Instance

All API communication flows through a single axios instance created in `src/utils/apiClient.ts`:

- Singleton pattern ensures consistent configuration across the application
- Automatic Bearer token injection via request interceptors
- Centralized error handling and response processing
- Credentials support enabled for cross-origin requests

### Store Integration

The API client integrates with Redux through a store reference pattern:

- `setStoreRef` function provides the API client access to current Redux state
- Request interceptors automatically extract access tokens from the user slice
- This pattern enables dynamic token injection without prop drilling

### API Endpoint Organization

API endpoints are centrally defined in `src/config/api.ts`:

- Structured endpoint definitions with type-safe URL building
- Consistent naming conventions for different API categories
- Helper functions for parameterized endpoints (e.g., conversation IDs)
- Easy maintenance and updates to API contracts

## Testing Infrastructure

The application employs a comprehensive testing strategy using modern React testing tools and practices.

### Testing Stack

The testing infrastructure is built on:

- **Jest** - Test runner and assertion library
- **React Testing Library** - Component testing utilities focused on user interactions
- **ts-jest** - TypeScript support for Jest with ESM compatibility
- **@testing-library/jest-dom** - Custom Jest matchers for DOM testing

### Test Organization

Tests follow a consistent organizational pattern:

- Each component has a dedicated `__tests__` folder within its directory
- Test files use the `.test.tsx` naming convention
- Tests are co-located with the components they test for easy maintenance
- Integration tests are organized in `src/pages/__tests__` for page-level testing

### Configuration

Jest is configured in `jest.config.js` with:

- ESM support for modern JavaScript modules
- Special handling for markdown/remark packages used in markdown rendering
- Coverage collection excluding type definition files and build artifacts
- React Testing Library setup in `src/setupTests.ts`

### Testing Philosophy

The testing approach emphasizes:

- Test only one behavior per test
- Keep tests small and fast
- Use clear and descriptive names
- Mock external dependencies
- Focus on meaningful coverage
- Make tests independent of each other
- Run test automatically (CI/CD)
- Update tests when code changes
- Keep tests readable

Tests focus on user interactions and component behavior rather than internal implementation, ensuring tests remain stable as the codebase evolves.

## Support and contacts

- Owners: @sede-enterprise/teams/shell-gen-ai-admins
- Maintainer: R.Willemse@shell.com

## Licensing

See [LICENSE](LICENSE).

## Contribution

For support and contributing to the project, refer to [CONTRIBUTION.md](CONTRIBUTION.md).

## InnerSource

### Repository Initialization Overview

This repository has been automatically generated to align with InnerSource best practices. As part of the setup, it includes essential foundational files and configurations to support collaboration, maintainability, and code quality:

- `README.md` – Project overview and usage instructions
- `LICENSE` – Open source licensing information
- `CODE_OF_CONDUCT.md` – Guidelines for respectful and inclusive collaboration
- `CONTRIBUTING.md` – Instructions for contributing to the project
- Pull Request Templates – To standardize PR submissions
- Issue Templates – To streamline bug reports and feature requests
- SonarQube Configuration – For continuous code quality analysis
