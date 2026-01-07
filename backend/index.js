const express = require("express");
const cors = require("cors");
const fs = require("fs");
const csv = require("csv-parser");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory storage for parsed CSV data
let airdropData = {
  recipients: [],
  amounts: [],
  loadedAt: null,
};

// Function to parse CSV file
function parseCSVFile(filePath) {
  return new Promise((resolve, reject) => {
    const results = {
      recipients: [],
      amounts: [],
    };

    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", (row) => {
        if (row.address && row.amount) {
          results.recipients.push(row.address.trim());
          results.amounts.push(row.amount.trim());
        }
      })
      .on("end", () => {
        results.loadedAt = new Date().toISOString();
        resolve(results);
      })
      .on("error", reject);
  });
}

// Routes

/**
 * GET /api/health
 * Health check endpoint
 */
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Airdrop Campaign Manager Backend is running",
    timestamp: new Date().toISOString(),
  });
});

/**
 * GET /api/airdrop-data
 * Get current airdrop data from CSV
 */
app.get("/api/airdrop-data", (req, res) => {
  if (airdropData.recipients.length === 0) {
    return res.json({
      recipients: [],
      amounts: [],
      count: 0,
      loadedAt: null,
    });
  }

  res.json({
    recipients: airdropData.recipients,
    amounts: airdropData.amounts,
    count: airdropData.recipients.length,
    loadedAt: airdropData.loadedAt,
  });
});

/**
 * POST /api/parse-csv
 * Parse and load CSV file
 */
app.post("/api/parse-csv", async (req, res) => {
  try {
    const csvPath = path.join(__dirname, "airdrop.csv");

    if (!fs.existsSync(csvPath)) {
      return res.status(404).json({
        error: "CSV file not found",
        path: csvPath,
      });
    }

    const data = await parseCSVFile(csvPath);
    airdropData = data;

    res.json({
      success: true,
      message: `Successfully loaded ${data.recipients.length} recipients`,
      data,
    });
  } catch (error) {
    res.status(500).json({
      error: "Failed to parse CSV file",
      message: error.message,
    });
  }
});

/**
 * GET /api/airdrop-data/summary
 * Get summary statistics about the airdrop
 */
app.get("/api/airdrop-data/summary", (req, res) => {
  if (airdropData.recipients.length === 0) {
    return res.json({
      totalRecipients: 0,
      totalAmount: "0",
      averageAmount: "0",
      loadedAt: null,
    });
  }

  const totalAmount = airdropData.amounts.reduce((sum, amount) => {
    return sum + parseFloat(amount || 0);
  }, 0);

  const averageAmount = (totalAmount / airdropData.recipients.length).toFixed(4);

  res.json({
    totalRecipients: airdropData.recipients.length,
    totalAmount: totalAmount.toFixed(4),
    averageAmount,
    loadedAt: airdropData.loadedAt,
  });
});

/**
 * POST /api/validate-airdrop
 * Validate recipient and amount data
 */
app.post("/api/validate-airdrop", (req, res) => {
  try {
    const { recipients, amounts } = req.body;

    if (!Array.isArray(recipients) || !Array.isArray(amounts)) {
      return res.status(400).json({
        valid: false,
        error: "Recipients and amounts must be arrays",
      });
    }

    if (recipients.length !== amounts.length) {
      return res.status(400).json({
        valid: false,
        error: "Number of recipients and amounts must match",
      });
    }

    const errors = [];

    // Validate each recipient and amount
    for (let i = 0; i < recipients.length; i++) {
      const recipient = recipients[i];
      const amount = amounts[i];

      // Check if recipient is a valid Ethereum address
      if (!/^0x[a-fA-F0-9]{40}$/.test(recipient)) {
        errors.push(`Row ${i + 1}: Invalid Ethereum address "${recipient}"`);
      }

      // Check if amount is a valid number
      const num = parseFloat(amount);
      if (isNaN(num) || num <= 0) {
        errors.push(`Row ${i + 1}: Invalid amount "${amount}"`);
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        valid: false,
        errors,
        errorCount: errors.length,
      });
    }

    res.json({
      valid: true,
      message: `All ${recipients.length} entries are valid`,
      count: recipients.length,
    });
  } catch (error) {
    res.status(500).json({
      valid: false,
      error: "Validation error",
      message: error.message,
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: "Not found",
    path: req.path,
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: "Internal server error",
    message: err.message,
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════╗
║     Airdrop Campaign Manager Backend                ║
║     🚀 Server running on http://localhost:${PORT}    ║
╚════════════════════════════════════════════════════╝
  `);

  // Auto-load CSV if it exists
  const csvPath = path.join(__dirname, "airdrop.csv");
  if (fs.existsSync(csvPath)) {
    parseCSVFile(csvPath)
      .then((data) => {
        airdropData = data;
        console.log(`✓ Loaded ${data.recipients.length} recipients from CSV`);
      })
      .catch((err) => {
        console.error("Failed to load CSV:", err.message);
      });
  } else {
    console.warn("⚠ airdrop.csv not found. Place your CSV file in the backend directory.");
  }
});
