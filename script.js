// ** IMPORTANT: Replace 'YOUR_SHEET_ID' and 'YOUR_GIST_ID' below **
const SHEET_ID = '2PACX-1vTgfI1hhJ-z-BC28q32AMHDxVSXKWl9D5WBlH45WG85ceXbp0lmGmLfofYSohV0UtFxW-Z_aNALWb-4'; 
const SHEET_NAME = 'live_ranking'; // Or whatever your sheet tab is named

// URL to fetch published data (Publish to web -> CSV/TSV)
// This URL structure is used for public or publicly shared sheets that have been published to the web.
const API_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json&sheet=${SHEET_NAME}`;

const tableBody = document.getElementById('ranking-table').querySelector('tbody');

// --- Helper Functions from previous script (Slightly modified) ---

/**
 * Creates the visual ALIVE blocks based on a string of status codes (e.g., "0 0 0 1 1").
 * @param {string} aliveStatusString - A string containing "0"s and "1"s separated by spaces.
 */
function createAliveStatus(aliveStatusString) {
    const statusDiv = document.createElement('div');
    statusDiv.className = 'alive-status';
    
    // Convert the space-separated string into an array of numbers
    const aliveArray = aliveStatusString.split(' ').map(s => parseInt(s.trim())); 

    aliveArray.forEach(status => {
        const block = document.createElement('div');
        block.className = 'alive-block';
        if (status === 1) {
            block.classList.add('filled');
        }
        statusDiv.appendChild(block);
    });

    return statusDiv;
}

/**
 * Populates the HTML table with data retrieved from the Google Sheet.
 * @param {Array<Object>} data - The array of row objects from the sheet.
 */
function populateTable(data) {
    // Clear any existing rows
    tableBody.innerHTML = ''; 

    data.forEach(item => {
        const row = tableBody.insertRow();
        
        // Add row classes for styling (based on data)
        if (item.Rank === 1) { // Assuming the sheet column is named 'Rank'
            row.classList.add('rank-1-row');
        }
        // Assuming we can highlight based on Rank #3, or if a 'Highlight' column is added
        if (item.Rank === 3) {
             row.classList.add('highlight-row');
        }

        // Cell 1: RANK
        row.insertCell().textContent = `#${item.Rank}`;

        // Cell 2: TEAM (Assuming the sheet column is named 'Team')
        row.insertCell().innerHTML = item.Team; 

        // Cell 3: PTS (Assuming the sheet column is named 'PTS')
        row.insertCell().textContent = item.PTS;

        // Cell 4: ALIVE (Assuming the sheet column is named 'AliveStatus')
        const aliveCell = row.insertCell();
        aliveCell.appendChild(createAliveStatus(item.AliveStatus));

        // Cell 5: ELIMS (Assuming the sheet column is named 'ELIMS')
        row.insertCell().textContent = item.ELIMS;
    });
}


// --- Main Fetch Function ---

async function fetchRankingData() {
    try {
        const response = await fetch(API_URL);
        
        // Google Visualization API returns a specific JSON structure wrapped in a function call.
        const text = await response.text();
        
        // Clean up the JSON string to be parsable
        const jsonString = text.substring(47, text.length - 2); 
        const parsedJson = JSON.parse(jsonString);
        
        // Extract row data and map it to simpler objects
        const columns = parsedJson.table.cols.map(col => col.label || col.id);
        const rows = parsedJson.table.rows.map(row => {
            let rowObject = {};
            row.c.forEach((cell, index) => {
                // Use the column label as the key
                const key = columns[index]; 
                // Use cell.v (value) or cell.f (formatted value)
                rowObject[key] = cell?.v ?? cell?.f ?? '';
            });
            return rowObject;
        });

        populateTable(rows);

    } catch (error) {
        console.error("Error fetching data from Google Sheets:", error);
        // Display an error message to the user on the page
        tableBody.innerHTML = '<tr><td colspan="5">Error loading ranking data. Check Sheet ID and network connection.</td></tr>';
    }
}

// Execute the main function to load data when the page starts
fetchRankingData();