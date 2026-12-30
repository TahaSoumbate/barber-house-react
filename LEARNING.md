# Learn through this project

## Prompt lesson

Taha's brief established the brand, audience, feeling, palette, decorative imagery, language, sections and booking goal. Those details made design decisions testable. Keep the brief as the reference when a tool recommends a different direction.

A useful next prompt names one feature, the desired behavior, its constraints and how to verify it. For example, “When I choose The Full Gentleman, show only times that leave 75 minutes before closing. Keep the page design. Test the closing-time rule and the form selection.”

For visual feedback, identify the element and the effect you want. “Increase the mobile service descriptions to 14px while keeping the card spacing balanced” provides a much clearer target than “make it better.”

## What this version teaches

1. A component receives props and renders a section of the interface.
2. `useState` stores a selection such as a gallery filter or booking service.
3. A click handler updates state, and React renders the matching content.
4. Derived values such as service duration and price come from the selected service.
5. `useEffect` requests availability when the selected date or service changes and discards superseded responses.
6. A pure business function can be tested independently of the browser.
7. Browser tests verify that the components, events, data and rendered page work together.

## One change to try yourself

In `src/booking.ts`, change The Beard Ritual price from 100 to 110. Check that both its service card and booking option show the new price. The price appears in both places because each reads the same service data.

## Independent exercise

Add a “Short appointment” gallery-independent service filter that shows only services lasting 30 minutes or less. Include a visible reset option and verify that choosing a filtered service still updates booking.

## Interview questions

- Why does the page own the selected service while the gallery owns its filter?
- How does the overlap condition prevent a 75-minute appointment from colliding with an existing reservation?
- Why does the save action validate the chosen time again after the available times have already been displayed?

## Learning checkpoint

The implementation and tests provide examples to explain and modify. Taha's independent understanding has not yet been assessed. Review state versus derived values, effect cleanup, local storage limitations and the unit/browser testing distinction together during the next learning cycle.
