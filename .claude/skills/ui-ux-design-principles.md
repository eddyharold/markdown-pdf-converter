---
name: ui-ux-design-principles
description: Core UI/UX design principles for creating intuitive, accessible, and user-centered interfaces. Use when designing new features, evaluating user flows, improving usability, or making design decisions.
---

# UI/UX Design Principles

## Foundational Principles

### Clarity Over Cleverness
- MUST prioritize user comprehension over creative complexity
- MUST use clear, concise labels instead of ambiguous icons alone
- SHOULD use familiar patterns before introducing novel interactions
- NEVER sacrifice usability for visual novelty

### Progressive Disclosure
- MUST show only essential information by default
- SHOULD reveal advanced options contextually
- MUST avoid overwhelming users with all options at once
- SHOULD use expandable sections for secondary features

### Consistency
- MUST maintain consistent interaction patterns throughout the app
- MUST use consistent terminology across all UI surfaces
- SHOULD align with platform conventions (web, iOS, Android)
- NEVER use the same visual element to mean different things

## Visual Hierarchy

### Information Architecture
- MUST establish clear primary, secondary, and tertiary content
- SHOULD use size, weight, and color to establish hierarchy
- MUST ensure the most important action is the most prominent
- SHOULD limit primary CTAs to one per section

### Spacing and Density
- MUST use whitespace to create visual separation
- SHOULD group related elements closer together
- MUST provide adequate touch targets (minimum 44x44px)
- NEVER create cramped interfaces to "save space"

### Alignment and Grid
- MUST align elements to a consistent grid system
- SHOULD use edge-to-edge alignment for visual stability
- MUST avoid center-aligning body text
- SHOULD maintain consistent margins and padding

## User Experience

### Feedback and Affordance
- MUST provide immediate feedback for all user actions
- MUST show visual affordances for interactive elements
- SHOULD use loading states for operations over 300ms
- MUST communicate system status clearly

### Error Prevention
- MUST validate input before submission when possible
- SHOULD use constraints to prevent invalid states
- MUST provide confirmation for destructive actions
- SHOULD disable actions that aren't currently available

### Error Recovery
- MUST provide clear, actionable error messages
- SHOULD suggest solutions, not just state problems
- MUST place error messages near the source of the error
- NEVER blame the user in error messages

### Cognitive Load
- MUST minimize decisions required per screen
- SHOULD break complex tasks into smaller steps
- MUST provide sensible defaults
- SHOULD remember user preferences and inputs

## Content and Communication

### Microcopy
- MUST use action-oriented button labels ("Save changes" not "OK")
- SHOULD write in active voice
- MUST avoid jargon unless the audience expects it
- SHOULD be conversational but professional

### Empty States
- MUST explain why the state is empty
- SHOULD provide a clear path to populate it
- MAY use illustration if it adds clarity
- NEVER leave users with a blank screen

### Onboarding
- SHOULD show value before asking for commitment
- MUST explain unusual or powerful features
- SHOULD use progressive onboarding over tours
- NEVER force users through lengthy setup flows

## Accessibility

### Color and Contrast
- MUST meet WCAG AA contrast requirements (4.5:1 for text)
- NEVER use color as the only means of conveying information
- SHOULD test designs in grayscale mode
- MUST ensure focus indicators are clearly visible

### Keyboard and Focus
- MUST make all interactive elements keyboard accessible
- SHOULD provide keyboard shortcuts for power users
- MUST show clear focus indicators
- SHOULD maintain logical tab order

### Screen Readers
- MUST provide text alternatives for images
- SHOULD use semantic HTML elements
- MUST use ARIA labels where semantic HTML isn't sufficient
- SHOULD test with actual screen readers

### Motion and Animation
- MUST respect `prefers-reduced-motion`
- SHOULD avoid auto-playing videos with sound
- MUST provide pause controls for moving content
- NEVER rely on animation to convey critical information

## Mobile and Responsive

### Touch Interaction
- MUST provide touch targets of at least 44x44px
- SHOULD place frequently used actions within thumb reach
- MUST avoid hover-dependent interactions on touch devices
- SHOULD support gestures users expect (swipe, pinch)

### Responsive Behavior
- MUST design mobile-first when appropriate
- SHOULD reflow content rather than shrink it
- MUST test at breakpoints between standard sizes
- NEVER hide critical features on mobile

## Performance and Perception

### Perceived Performance
- MUST show immediate feedback for user actions
- SHOULD use optimistic UI updates when safe
- MUST use skeleton screens over spinners for content
- SHOULD load above-the-fold content first

### Progressive Enhancement
- MUST ensure core functionality works without JavaScript
- SHOULD enhance with JavaScript when available
- MUST handle slow connections gracefully
- SHOULD provide offline fallbacks when possible

## Information Design

### Data Visualization
- MUST choose appropriate chart types for data
- SHOULD start axes at zero unless there's good reason
- MUST provide context for numbers (comparisons, trends)
- NEVER distort data for visual effect

### Forms
- MUST group related fields logically
- SHOULD use single-column layouts for forms
- MUST place labels above fields (not beside or inside)
- SHOULD validate inline during input when helpful
- MUST clearly mark required vs optional fields

### Tables and Lists
- SHOULD enable sorting and filtering for large datasets
- MUST provide clear column headers
- SHOULD use zebra striping for wide tables
- MUST support keyboard navigation

## Design Patterns

### Navigation
- MUST make the current location clear
- SHOULD provide breadcrumbs for deep hierarchies
- MUST make navigation consistent across the app
- SHOULD limit primary navigation items to 5-7

### Search
- MUST show recent or suggested searches
- SHOULD provide filters for large result sets
- MUST handle no results gracefully
- SHOULD show search progress for slow queries

### Settings and Preferences
- SHOULD organize by user goals, not system architecture
- MUST provide sensible defaults
- SHOULD show the impact of settings changes
- MUST allow users to reset to defaults

## Testing and Validation

### Usability Testing
- SHOULD test with representative users early and often
- MUST observe real users attempting real tasks
- SHOULD ask users to think aloud during testing
- NEVER test only with team members or experts

### Heuristic Evaluation
- SHOULD evaluate against established heuristics (Nielsen)
- MUST identify obvious usability problems before user testing
- SHOULD involve multiple evaluators for coverage
- MUST prioritize issues by severity and frequency

## Anti-Patterns to Avoid

### Dark Patterns
- NEVER make cancellation harder than signup
- NEVER hide costs until checkout
- NEVER pre-check opt-in boxes
- NEVER use confusing language to trick users

### Common Mistakes
- NEVER use carousels for critical content
- NEVER auto-advance carousels without user control
- NEVER use modal dialogs for non-critical information
- NEVER break browser conventions (back button, scroll)
- NEVER open links in new tabs without indication

## When to Break the Rules

- If user research shows the pattern doesn't work for your users
- If platform conventions strongly differ from these guidelines
- If breaking a rule meaningfully improves the user experience
- When explicitly requested by stakeholders with clear reasoning

ALWAYS document and justify deviations from these principles.
