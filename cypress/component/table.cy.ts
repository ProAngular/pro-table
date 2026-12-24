import { mount } from 'cypress/angular';
import { checkAccessibility } from 'support/check-accessibility';
import { pressEnter } from 'support/press-enter';

import { TestRow, createColumns, createRows } from 'src/app/testing/table-host';

import { TableComponent } from 'src/app/public/public';

/** Shows a table the way an application does, with these attributes. */
function mountTable(data: null | TestRow[], attributes: string = ''): void {
  mount(`<pro-table [columns]="columns" [data]="data" ${attributes} />`, {
    componentProperties: { columns: createColumns(), data },
    imports: [TableComponent],
  });
}

describe('TableComponent', (): void => {
  it('is accessible with every option', (): void => {
    mountTable(
      createRows(),
      '[highlightOddRows]="true" [rowClickEnabled]="true" selectable stickyHeader',
    );

    cy.get('[aria-label="Select row 3"]').should('exist');
    checkAccessibility();
  });

  it('is accessible without rows', (): void => {
    mountTable([]);

    cy.contains('td', 'No items to display.').should('be.visible');
    checkAccessibility();
  });

  it('is accessible while it loads', (): void => {
    mountTable(null);

    cy.contains('p', 'Loading...').should('be.visible');
    checkAccessibility();
  });

  it('sorts and selects with the keyboard', (): void => {
    mountTable(createRows(), 'selectable');

    cy.contains('td', 'Cara').should('be.visible');
    cy.press(Cypress.Keyboard.Keys.TAB);
    cy.focused().should('have.attr', 'aria-label', 'Select all rows');
    cy.press(Cypress.Keyboard.Keys.TAB);
    cy.focused().should('contain.text', 'Name');
    pressEnter();
    cy.contains('th', 'Name').should('have.attr', 'aria-sort', 'ascending');

    cy.press(Cypress.Keyboard.Keys.TAB);
    cy.press(Cypress.Keyboard.Keys.TAB);
    cy.focused().should('have.attr', 'aria-label', 'Select row 1');
    cy.press(Cypress.Keyboard.Keys.SPACE);
    cy.focused().should('be.checked');
  });
});
