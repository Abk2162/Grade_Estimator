// Assume 'subjectData' is the JSON object loaded from the file above
const subjectData = require('./cse_subjects.json');

/**
 * Calculates the Grade Point based on Percentage.
 * Source: Regulation R24 Table 10.2 
 */
function getGradePoint(percentage) {
    if (percentage >= 90) return 10;      // O (Outstanding)
    if (percentage >= 80) return 9;       // A+ (Excellent)
    if (percentage >= 70) return 8;       // A (Very Good)
    if (percentage >= 60) return 7;       // B+ (Good)
    if (percentage >= 50) return 6;       // B (Average)
    if (percentage >= 40) return 5;       // C (Pass)
    return 0;                             // F (Fail)
}

/**
 * Main Function to Calculate SGPA
 * @param {string} semesterCode - e.g., "1-2"
 * @param {Array} userMarks - Array of objects: [{ code: "M120A", internal: 35, external: 50 }, ...]
 */
function calculateSGPA(semesterCode, userMarks) {
    // 1. Fetch the subjects for the selected semester
    const semesterSubjects = subjectData.semesters[semesterCode];
    
    if (!semesterSubjects) {
        console.error("Invalid Semester Code");
        return null;
    }

    let totalCreditPoints = 0;
    let totalCredits = 0;
    let results = [];

    // 2. Loop through each subject in the curriculum
    semesterSubjects.forEach(subject => {
        // Find the marks provided by the user for this subject code
        const userEntry = userMarks.find(m => m.code === subject.code);

        // Default to 0 if user hasn't entered marks yet
        const internal = userEntry ? parseFloat(userEntry.internal) : 0;
        const external = userEntry ? parseFloat(userEntry.external) : 0;
        
        // Validation: Ensure marks don't exceed max allowed for that subject
        if (internal > subject.max_int || external > subject.max_ext) {
             console.warn(`Warning: Marks for ${subject.code} exceed maximum allowed.`);
        }

        const totalMarksObtained = internal + external;
        const maxTotalMarks = subject.max_int + subject.max_ext;
        
        // Calculate Percentage
        const percentage = (totalMarksObtained / maxTotalMarks) * 100;

        // Get Grade Point
        const gradePoint = getGradePoint(percentage);

        // Calculate Credit Points for this subject
        const creditPoints = gradePoint * subject.credits;

        // Add to totals
        totalCreditPoints += creditPoints;
        totalCredits += subject.credits;

        results.push({
            code: subject.code,
            title: subject.title,
            credits: subject.credits,
            percentage: percentage.toFixed(2),
            gradePoint: gradePoint,
            creditPoints: creditPoints
        });
    });

    // 3. Final SGPA Calculation
    // SGPA = Sum(Credit Points) / Sum(Total Credits) [cite: 310]
    const sgpa = totalCreditPoints / totalCredits;

    return {
        semester: semesterCode,
        details: results,
        totalCredits: totalCredits,
        totalCreditPoints: totalCreditPoints,
        sgpa: sgpa.toFixed(2) // Regulation says round to 2 decimal places [cite: 311]
    };
}

// --- Example Usage ---
// Let's simulate the calculation for your 1-2 Semester based on your previous image
const userInputMarks = [
    { code: "M120A", internal: 40, external: 51 },
    { code: "M120B", internal: 32, external: 41 },
    { code: "M122A", internal: 40, external: 38 },
    { code: "M125A", internal: 40, external: 51 },
    { code: "M1201", internal: 37, external: 57 },
    { code: "M1221", internal: 39, external: 60 },
    { code: "M1252", internal: 40, external: 57 },
    { code: "M1233", internal: 33, external: 45 } 
];

const result = calculateSGPA("1-2", userInputMarks);
console.log(`Calculated SGPA: ${result.sgpa}`);