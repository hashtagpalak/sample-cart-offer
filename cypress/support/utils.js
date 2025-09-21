let restaurantCounter = 100; // starts from 100

// Generate unique restaurant IDs
export const getUniqueRestaurantId = () => {
    const id = String(restaurantCounter); // e.g., '100', '101'
    restaurantCounter++;
    return id;
};

// Validate API response
export const validateResponse = (res, expectedStatus, expectedBody) => {
    expect(expectedStatus).to.include(res.status);

    if (expectedBody) {
        Object.entries(expectedBody).forEach(([key, value]) => {
            expect(res.body[key]).to.eq(value);
        });
    }
};

// Prepare payload before sending in API
export const preparePayload = (payload) => {
    if (!payload) return payload;

    // raw JSON (string) case
    if (typeof payload === 'string') return payload;

    // dynamically assign restaurant_id if null
    if (payload.restaurant_id === null) {
        return { ...payload, restaurant_id: getUniqueRestaurantId() };
    }

    return payload;
};
