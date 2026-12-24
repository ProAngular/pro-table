import { mount } from 'cypress/angular';
import { checkAccessibility } from 'support/check-accessibility';

import { Footer, Header } from 'src/app/layout';

describe('Header', (): void => {
  it('leads through its links with the keyboard', (): void => {
    mount(Header);

    cy.get('header').should('be.visible');
    cy.press(Cypress.Keyboard.Keys.TAB);
    cy.focused().should('have.attr', 'href', 'https://www.ProAngular.com');
    cy.press(Cypress.Keyboard.Keys.TAB);
    cy.focused().should(
      'have.attr',
      'href',
      'https://github.com/ProAngular/pro-table',
    );
    checkAccessibility();
  });
});

describe('Footer', (): void => {
  it('is accessible', (): void => {
    mount(Footer);

    cy.get('footer').should('be.visible');
    checkAccessibility();
  });
});
