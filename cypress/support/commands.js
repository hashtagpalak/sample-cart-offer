// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })

// Helper: add offer

// Add Offer
Cypress.Commands.add("addOffer", (offer, headers = {}) => {
    return cy.request({
        method: 'POST',
        url: `${Cypress.config('baseUrl')}/api/v1/offer`,
        body: offer,
        headers: { 'Content-Type': 'application/json', ...headers },
        failOnStatusCode: false
    });
});

// Apply Offer
Cypress.Commands.add("applyOffer", (cartValue, userId, restaurantId, headers = {}) => {
    return cy.request({
        method: 'POST',
        url: `${Cypress.config('baseUrl')}/api/v1/cart/apply_offer`,
        body: { cart_value: cartValue, user_id: userId, restaurant_id: restaurantId },
        headers: { 'Content-Type': 'application/json', ...headers },
        failOnStatusCode: false
    });
});

// Get User Segment
Cypress.Commands.add('getUserSegment', (userId, headers = {}) => {
    return cy.request({
        method: 'GET',
        url: `${Cypress.config('baseUrl')}/api/v1/user_segment?user_id=${userId}`,
        headers: { 'accept': 'application/json', ...headers },
        failOnStatusCode: false
    });
});
