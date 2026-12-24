import { mount } from 'cypress/angular';
import { checkAccessibility } from 'support/check-accessibility';

import { TableExample } from 'src/app/components';

describe('TableExample', (): void => {
  it('opens a row with the keyboard', (): void => {
    mount(TableExample);

    cy.contains('mat-checkbox', 'Enable Expandable Rows').find('input').focus();
    cy.press(Cypress.Keyboard.Keys.SPACE);
    cy.contains('button', 'Expand').focus();
    cy.press(Cypress.Keyboard.Keys.SPACE);

    cy.contains('pre', 'luke@jedi.com').should('be.visible');
    checkAccessibility();
  });

  it('is accessible with every option', (): void => {
    mount(TableExample);

    cy.contains('mat-checkbox', 'Selectable Rows').find('input').click();
    cy.get('mat-checkbox input')
      .filter('[role="group"] *')
      .each((option: JQuery): void => {
        cy.wrap(option).check();
      });
    cy.get('[aria-label="Select row 1"]').check();

    cy.get('textarea').should('contain.value', 'Luke Skywalker');
    checkAccessibility();
  });
});
