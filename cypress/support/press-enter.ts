/**
 * Presses Enter the way a keyboard does. `cy.press()` leaves out the key code,
 * and without it the sort headers of Material do nothing.
 */
export function pressEnter(): void {
  for (const type of ['keyDown', 'keyUp']) {
    cy.then((): Promise<unknown> =>
      Cypress.automation('remote:debugger:protocol', {
        command: 'Input.dispatchKeyEvent',
        params: {
          code: 'Enter',
          key: 'Enter',
          type,
          windowsVirtualKeyCode: 13,
        },
      }),
    );
  }
}
