// sample transactions data
var INITIAL_TRANSACTIONS = [
    // april 2026
    { id: 59, date: "2026-04-01", description: "Monthly Salary", amount: 88000, category: "Salary", type: "income" },
    { id: 60, date: "2026-04-01", description: "Rent Payment", amount: 18000, category: "Bills", type: "expense" },

    // march 2026
    { id: 1, date: "2026-03-01", description: "Monthly Salary", amount: 85000, category: "Salary", type: "income" },
    { id: 2, date: "2026-03-03", description: "Rent Payment", amount: 18000, category: "Bills", type: "expense" },
    { id: 3, date: "2026-03-05", description: "Swiggy Order", amount: 450, category: "Food", type: "expense" },
    { id: 4, date: "2026-03-07", description: "Metro Card Recharge", amount: 1000, category: "Transport", type: "expense" },
    { id: 5, date: "2026-03-10", description: "Netflix Subscription", amount: 649, category: "Entertainment", type: "expense" },
    { id: 6, date: "2026-03-12", description: "Grocery - BigBasket", amount: 3200, category: "Food", type: "expense" },
    { id: 7, date: "2026-03-14", description: "Freelance Web Project", amount: 15000, category: "Freelance", type: "income" },
    { id: 8, date: "2026-03-16", description: "Amazon - Headphones", amount: 2500, category: "Shopping", type: "expense" },
    { id: 9, date: "2026-03-18", description: "Electricity Bill", amount: 1800, category: "Bills", type: "expense" },
    { id: 10, date: "2026-03-20", description: "Doctor Consultation", amount: 800, category: "Health", type: "expense" },
    { id: 11, date: "2026-03-22", description: "Zomato Dinner", amount: 620, category: "Food", type: "expense" },
    { id: 12, date: "2026-03-25", description: "Uber Rides", amount: 950, category: "Transport", type: "expense" },
    { id: 13, date: "2026-03-28", description: "Movie Tickets", amount: 700, category: "Entertainment", type: "expense" },

    // feb 2026
    { id: 14, date: "2026-02-01", description: "Monthly Salary", amount: 85000, category: "Salary", type: "income" },
    { id: 15, date: "2026-02-03", description: "Rent Payment", amount: 18000, category: "Bills", type: "expense" },
    { id: 16, date: "2026-02-05", description: "Grocery Shopping", amount: 2800, category: "Food", type: "expense" },
    { id: 17, date: "2026-02-08", description: "Uber rides", amount: 1200, category: "Transport", type: "expense" },
    { id: 18, date: "2026-02-10", description: "Spotify Premium", amount: 119, category: "Entertainment", type: "expense" },
    { id: 19, date: "2026-02-12", description: "Myntra - Clothes", amount: 3400, category: "Shopping", type: "expense" },
    { id: 20, date: "2026-02-15", description: "Freelance Design Work", amount: 10000, category: "Freelance", type: "income" },
    { id: 21, date: "2026-02-17", description: "Internet Bill", amount: 999, category: "Bills", type: "expense" },
    { id: 22, date: "2026-02-20", description: "Pharmacy", amount: 450, category: "Health", type: "expense" },
    { id: 23, date: "2026-02-23", description: "Dominos Pizza", amount: 550, category: "Food", type: "expense" },
    { id: 24, date: "2026-02-25", description: "Auto fare", amount: 350, category: "Transport", type: "expense" },

    // jan 2026
    { id: 25, date: "2026-01-01", description: "Monthly Salary", amount: 82000, category: "Salary", type: "income" },
    { id: 26, date: "2026-01-04", description: "Rent Payment", amount: 18000, category: "Bills", type: "expense" },
    { id: 27, date: "2026-01-06", description: "New Year Dinner", amount: 2500, category: "Food", type: "expense" },
    { id: 28, date: "2026-01-09", description: "Cab to office", amount: 800, category: "Transport", type: "expense" },
    { id: 29, date: "2026-01-12", description: "Flipkart - Books", amount: 1200, category: "Shopping", type: "expense" },
    { id: 30, date: "2026-01-15", description: "Electricity Bill", amount: 1650, category: "Bills", type: "expense" },
    { id: 31, date: "2026-01-18", description: "Gym Membership", amount: 2000, category: "Health", type: "expense" },
    { id: 32, date: "2026-01-22", description: "Theatre Show", amount: 1500, category: "Entertainment", type: "expense" },
    { id: 33, date: "2026-01-28", description: "Grocery - DMart", amount: 3000, category: "Food", type: "expense" },

    // dec 2025
    { id: 34, date: "2025-12-01", description: "Monthly Salary", amount: 82000, category: "Salary", type: "income" },
    { id: 35, date: "2025-12-03", description: "Rent Payment", amount: 18000, category: "Bills", type: "expense" },
    { id: 36, date: "2025-12-06", description: "Christmas Shopping", amount: 5500, category: "Shopping", type: "expense" },
    { id: 37, date: "2025-12-10", description: "Swiggy Orders", amount: 1800, category: "Food", type: "expense" },
    { id: 38, date: "2025-12-14", description: "Freelance Project", amount: 12000, category: "Freelance", type: "income" },
    { id: 39, date: "2025-12-18", description: "Train Tickets", amount: 2200, category: "Transport", type: "expense" },
    { id: 40, date: "2025-12-22", description: "OTT Subscriptions", amount: 1200, category: "Entertainment", type: "expense" },
    { id: 41, date: "2025-12-26", description: "Medicines", amount: 600, category: "Health", type: "expense" },
    { id: 42, date: "2025-12-30", description: "Year-end party", amount: 3000, category: "Food", type: "expense" },

    // nov 2025
    { id: 43, date: "2025-11-01", description: "Monthly Salary", amount: 80000, category: "Salary", type: "income" },
    { id: 44, date: "2025-11-03", description: "Rent Payment", amount: 17500, category: "Bills", type: "expense" },
    { id: 45, date: "2025-11-07", description: "Diwali Shopping", amount: 8000, category: "Shopping", type: "expense" },
    { id: 46, date: "2025-11-10", description: "Groceries", amount: 2600, category: "Food", type: "expense" },
    { id: 47, date: "2025-11-14", description: "Cab Rides", amount: 1100, category: "Transport", type: "expense" },
    { id: 48, date: "2025-11-18", description: "WiFi Bill", amount: 999, category: "Bills", type: "expense" },
    { id: 49, date: "2025-11-22", description: "Concert Tickets", amount: 2500, category: "Entertainment", type: "expense" },
    { id: 50, date: "2025-11-25", description: "Eye Checkup", amount: 1500, category: "Health", type: "expense" },

    // oct 2025
    { id: 51, date: "2025-10-01", description: "Monthly Salary", amount: 80000, category: "Salary", type: "income" },
    { id: 52, date: "2025-10-04", description: "Rent Payment", amount: 17500, category: "Bills", type: "expense" },
    { id: 53, date: "2025-10-08", description: "Zepto Groceries", amount: 2100, category: "Food", type: "expense" },
    { id: 54, date: "2025-10-12", description: "Rapido Bike", amount: 400, category: "Transport", type: "expense" },
    { id: 55, date: "2025-10-16", description: "Amazon - Charger", amount: 900, category: "Shopping", type: "expense" },
    { id: 56, date: "2025-10-20", description: "Gas Bill", amount: 750, category: "Bills", type: "expense" },
    { id: 57, date: "2025-10-24", description: "Movie Night", amount: 500, category: "Entertainment", type: "expense" },
    { id: 58, date: "2025-10-28", description: "Dental Cleaning", amount: 1200, category: "Health", type: "expense" }
];

var ALL_CATEGORIES = ["Food", "Transport", "Shopping", "Bills", "Entertainment", "Health", "Salary", "Freelance", "Other"];
