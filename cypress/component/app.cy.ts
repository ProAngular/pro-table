import { mount } from 'cypress/angular';
import { checkAccessibility } from 'support/check-accessibility';

import { App } from 'src/app/app';

describe('App', (): void => {
  it('is accessible', (): void => {
    mount(App);

    cy.get('main h1').should('have.length', 1).and('be.visible');
    checkAccessibility();
  });

  it('keeps the header in view', (): void => {
    mount(App);

    cy.scrollTo('bottom');
    cy.get('header').should((header: JQuery): void => {
      expect(header[0]?.getBoundingClientRect().top).to.equal(0);
    });
  });
});
