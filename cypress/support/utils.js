let restaurantCounter = 100; // starts from 100

// Generate unique restaurant IDs
export const getUniqueRestaurantId = () => {
    const id = restaurantCounter; // e.g., 100, 101
    restaurantCounter++;
    return id;
};


