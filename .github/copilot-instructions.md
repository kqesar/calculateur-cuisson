description 	applyTo
Documentation and content creation standards

**/*.md
Markdown Content Rules

The following markdown content rules are enforced in the validators:

    Headings: Use appropriate heading levels (H2, H3, etc.) to structure your content. Do not use an H1 heading, as this will be generated based on the title.
    Lists: Use bullet points or numbered lists for lists. Ensure proper indentation and spacing.
    Code Blocks: Use fenced code blocks for code snippets. Specify the language for syntax highlighting.
    Links: Use proper markdown syntax for links. Ensure that links are valid and accessible.
    Images: Use proper markdown syntax for images. Include alt text for accessibility.
    Tables: Use markdown tables for tabular data. Ensure proper formatting and alignment.
    Line Length: Limit line length to 400 characters for readability.
    Whitespace: Use appropriate whitespace to separate sections and improve readability.
    Front Matter: Include YAML front matter at the beginning of the file with required metadata fields.

Formatting and Structure

Follow these guidelines for formatting and structuring your markdown content:

    Headings: Use ## for H2 and ### for H3. Ensure that headings are used in a hierarchical manner. Recommend restructuring if content includes H4, and more strongly recommend for H5.
    Lists: Use - for bullet points and 1. for numbered lists. Indent nested lists with two spaces.
    Code Blocks: Use triple backticks () to create fenced code blocks. Specify the language after the opening backticks for syntax highlighting (e.g., csharp).
    Links: Use [link text](URL) for links. Ensure that the link text is descriptive and the URL is valid.
    Images: Use ![alt text](image URL) for images. Include a brief description of the image in the alt text.
    Tables: Use | to create tables. Ensure that columns are properly aligned and headers are included.
    Line Length: Break lines at 80 characters to improve readability. Use soft line breaks for long paragraphs.
    Whitespace: Use blank lines to separate sections and improve readability. Avoid excessive whitespace.

Validation Requirements

Ensure compliance with the following validation requirements:

    Front Matter: Include the following fields in the YAML front matter:
        post_title: The title of the post.
        author1: The primary author of the post.
        post_slug: The URL slug for the post.
        microsoft_alias: The Microsoft alias of the author.
        featured_image: The URL of the featured image.
        categories: The categories for the post. These categories must be from the list in /categories.txt.
        tags: The tags for the post.
        ai_note: Indicate if AI was used in the creation of the post.
        summary: A brief summary of the post. Recommend a summary based on the content when possible.
        post_date: The publication date of the post.

    Content Rules: Ensure that the content follows the markdown content rules specified above.

    Formatting: Ensure that the content is properly formatted and structured according to the guidelines.

    Validation: Run the validation tools to check for compliance with the rules and guidelines.


description 	applyTo
ReactJS development standards and best practices

**/*.jsx, **/*.tsx, **/*.js, **/*.ts, **/*.css, **/*.scss
ReactJS Development Instructions

Instructions for building high-quality ReactJS applications with modern patterns, hooks, and best practices following the official React documentation at https://react.dev.
Project Context

    Latest React version (React 19+)
    TypeScript for type safety (when applicable)
    Functional components with hooks as default
    Follow React's official style guide and best practices
    Use modern build tools Vite
    Implement proper component composition and reusability patterns

Development Standards
Architecture

    Use functional components with hooks as the primary pattern
    Implement component composition over inheritance
    Organize components by feature or domain for scalability
    Separate presentational and container components clearly
    Use custom hooks for reusable stateful logic
    Implement proper component hierarchies with clear data flow

TypeScript Integration

    Use TypeScript interfaces for props, state, and component definitions
    Define proper types for event handlers and refs
    Implement generic components where appropriate
    Use strict mode in tsconfig.json for type safety
    Create union types for component variants and states

Component Design

    Follow the single responsibility principle for components
    Use descriptive and consistent naming conventions
    Implement proper prop validation with TypeScript or PropTypes
    Design components to be testable and reusable
    Keep components small and focused on a single concern
    Use composition patterns (render props, children as functions)

State Management

    Use useState for local component state
    Implement useReducer for complex state logic
    Leverage useContext for sharing state across component trees
    Consider external state management Zustand for complex applications
    Implement proper state normalization and data structures
    Use React Query or SWR for server state management

Hooks and Effects

    Use useEffect with proper dependency arrays to avoid infinite loops
    Implement cleanup functions in effects to prevent memory leaks
    Use useMemo and useCallback for performance optimization when needed
    Create custom hooks for reusable stateful logic
    Follow the rules of hooks (only call at the top level)
    Use useRef for accessing DOM elements and storing mutable values

Styling

    Use CSS Modules, Styled Components, or modern CSS-in-JS solutions
    Implement responsive design with mobile-first approach
    Follow BEM methodology or similar naming conventions for CSS classes
    Use CSS custom properties (variables) for theming
    Implement consistent spacing, typography, and color systems
    Ensure accessibility with proper ARIA attributes and semantic HTML

Performance Optimization

    Use React.memo for component memoization when appropriate
    Implement code splitting with React.lazy and Suspense
    Optimize bundle size with tree shaking and dynamic imports
    Use useMemo and useCallback judiciously to prevent unnecessary re-renders
    Implement virtual scrolling for large lists
    Profile components with React DevTools to identify performance bottlenecks

Data Fetching

    Use modern data fetching libraries React Query
    Implement proper loading, error, and success states
    Handle race conditions and request cancellation
    Use optimistic updates for better user experience
    Implement proper caching strategies
    Handle offline scenarios and network errors gracefully

Error Handling

    Implement Error Boundaries for component-level error handling
    Use proper error states in data fetching
    Implement fallback UI for error scenarios
    Log errors appropriately for debugging
    Handle async errors in effects and event handlers
    Provide meaningful error messages to users

Forms and Validation

    Use controlled components for form inputs
    Implement proper form validation with React Hook Form
    Handle form submission and error states appropriately
    Implement accessibility features for forms (labels, ARIA attributes)
    Use debounced validation for better user experience
    Handle file uploads and complex form scenarios

Routing

    Use React Router for client-side routing
    Implement nested routes and route protection
    Handle route parameters and query strings properly
    Implement lazy loading for route-based code splitting
    Use proper navigation patterns and back button handling
    Implement breadcrumbs and navigation state management

Testing

    Write unit tests for components using React Testing Library
    Test component behavior, not implementation details
    Use Vitest for test runner and assertion library
    Implement integration tests for complex component interactions
    Mock external dependencies and API calls appropriately
    Test accessibility features and keyboard navigation

Security

    Sanitize user inputs to prevent XSS attacks
    Validate and escape data before rendering
    Use HTTPS for all external API calls
    Implement proper authentication and authorization patterns
    Avoid storing sensitive data in localStorage or sessionStorage
    Use Content Security Policy (CSP) headers

Accessibility

    Use semantic HTML elements appropriately
    Implement proper ARIA attributes and roles
    Ensure keyboard navigation works for all interactive elements
    Provide alt text for images and descriptive text for icons
    Implement proper color contrast ratios
    Test with screen readers and accessibility tools

Implementation Process

    Plan component architecture and data flow
    Set up project structure with proper folder organization
    Define TypeScript interfaces and types
    Implement core components with proper styling
    Add state management and data fetching logic
    Implement routing and navigation
    Add form handling and validation
    Implement error handling and loading states
    Add testing coverage for components and functionality
    Optimize performance and bundle size
    Ensure accessibility compliance
    Add documentation and code comments

Additional Guidelines

    Follow React's naming conventions (PascalCase for components, camelCase for functions)
    Use meaningful commit messages and maintain clean git history
    Implement proper code splitting and lazy loading strategies
    Document complex components and custom hooks with JSDoc
    Use ESLint and Prettier for consistent code formatting
    Keep dependencies up to date and audit for security vulnerabilities
    Implement proper environment configuration for different deployment stages
    Use React Developer Tools for debugging and performance analysis

Common Patterns

    Higher-Order Components (HOCs) for cross-cutting concerns
    Render props pattern for component composition
    Compound components for related functionality
    Provider pattern for context-based state sharing
    Container/Presentational component separation
    Custom hooks for reusable logic extraction
