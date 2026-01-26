# Toddler Nutrition Classification

A simple application to help classify nutritional status for toddlers using common measurements: age (months), weight (kg), height (cm), and BMI. It is designed for quick assessments and local record keeping.

## Key Features

- Quick assessment: enter name, age, weight, and height; BMI is calculated automatically.
- Instant results: the nutrition status appears right after saving an assessment.
- History: save assessments and export the history as CSV.
- Dataset management: import CSV to update the reference dataset.
- Offline-first: your data is stored locally on your device.

## How to Use

- Open New Assessment, fill in the child’s data, then save to see the classification result.
- Open History to review, search, and export past assessments.
- Use Dataset Admin to import or update the reference dataset in CSV format.

## CSV Format (Optional)

For dataset import, use the following headers so data is recognized correctly:
`child_name,age_months,weight_kg,height_cm,bmi,nutrition_status`

Notes:

- `bmi` can be left empty and will be calculated automatically.
- If your existing file uses different headers, rename them to match the format above.

## Important Notes

- This app is for educational and decision-support purposes only; it is not a substitute for professional medical diagnosis.
- Your data is stored locally on your device and is not sent to a server.

## Support

If you find a bug or have suggestions, please open an issue or contact the project maintainer.
