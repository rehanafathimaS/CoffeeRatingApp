
const coffeeList = document.getElementById("coffee-list");
const leaderboardList = document.getElementById("leaderboard-list");

// Coffee photos from Unsplash
const coffeeImages = {
    Light: [
        "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=700&q=80",
        "https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=700&q=80"
    ],
    Medium: [
        "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=80",
        "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=700&q=80"
    ],
    Dark: [
        "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=700&q=80",
        "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=700&q=80"
    ]
};

// Select an image for each coffee
function getCoffeeImage(coffee) {
    const images = coffeeImages[coffee.roast] || coffeeImages.Medium;
    return images[(coffee.id - 1) % images.length];
}

// Fetch all coffees
async function loadCoffees() {
    try {
        const response = await fetch("/api/coffees");

        if (!response.ok) {
            throw new Error("Unable to fetch coffees");
        }

        const coffees = await response.json();
        displayCoffees(coffees);

    } catch (error) {
        coffeeList.innerHTML = "<p>Failed to load coffees.</p>";
        console.error(error);
    }
}

// Display coffee cards
function displayCoffees(coffees) {
    coffeeList.innerHTML = "";

    coffees.forEach(coffee => {
        const card = document.createElement("div");
        card.className = "coffee-card";

        card.innerHTML = `
            <img
                class="coffee-image"
                src="${getCoffeeImage(coffee)}"
                alt="${coffee.name}"
                loading="lazy"
                onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=80';"
            >

            <h3>${coffee.name}</h3>

            <p><strong>Origin:</strong> ${coffee.origin}</p>
            <p><strong>Roast:</strong> ${coffee.roast}</p>

            <div class="rating-display">
                ⭐ ${Number(coffee.rating).toFixed(1)} / 5
            </div>

            <p>Total Votes: ${coffee.votes}</p>

            <p>Rate this coffee:</p>

            <div class="rating-controls">
                ${[1, 2, 3, 4, 5].map(rating => `
                    <button
                        class="rating-btn"
                        data-id="${coffee.id}"
                        data-rating="${rating}">
                        ${rating} ⭐
                    </button>
                `).join("")}
            </div>
        `;

        coffeeList.appendChild(card);
    });
}

// Submit a rating
async function submitRating(coffeeId, rating) {
    try {
        const response = await fetch(`/api/coffees/${coffeeId}/vote`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ rating })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Rating submission failed");
        }

        alert("Your rating has been submitted successfully!");

        await loadCoffees();
        await loadLeaderboard();

    } catch (error) {
        alert(error.message);
        console.error(error);
    }
}

// Handle rating button clicks
coffeeList.addEventListener("click", function(event) {
    const button = event.target.closest(".rating-btn");

    if (!button) return;

    const coffeeId = button.dataset.id;
    const rating = Number(button.dataset.rating);

    submitRating(coffeeId, rating);
});

// Fetch leaderboard
async function loadLeaderboard() {
    try {
        const response = await fetch("/api/leaderboard");

        if (!response.ok) {
            throw new Error("Unable to fetch leaderboard");
        }

        const coffees = await response.json();
        displayLeaderboard(coffees);

    } catch (error) {
        leaderboardList.innerHTML = "<p>Failed to load leaderboard.</p>";
        console.error(error);
    }
}

// Display leaderboard
function displayLeaderboard(coffees) {
    leaderboardList.innerHTML = "";

    if (coffees.length === 0) {
        leaderboardList.innerHTML = "<p>No ratings available yet.</p>";
        return;
    }

    coffees.forEach((coffee, index) => {
        const item = document.createElement("div");
        item.className = "leaderboard-item";

        item.innerHTML = `
            <div>
                <h3>${index + 1}. ${coffee.name}</h3>
                <p>${coffee.origin} · ${coffee.roast} Roast</p>
            </div>

            <div>
                <strong>⭐ ${Number(coffee.rating).toFixed(1)} / 5</strong>
                <p>${coffee.votes} votes</p>
            </div>
        `;

        leaderboardList.appendChild(item);
    });
}

// Load application data
loadCoffees();
loadLeaderboard();
