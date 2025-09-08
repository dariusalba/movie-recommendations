"use client";
import React, { useState } from 'react';
type ImportLetterboxdProps = {
  onImport: (movies: Array<{ title: string; year: number; userRating: number; watchedDate: string | null }>) => { matched: number; unmatched: number };
};

export function ImportLetterboxd({
  onImport
}: ImportLetterboxdProps) {
  const [csvContent, setCsvContent] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [importResults, setImportResults] = useState<{ matched: number; unmatched: number } | null>(null);
  interface FileUploadEvent extends React.ChangeEvent<HTMLInputElement> {}


  const handleFileUpload = (event: FileUploadEvent) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e: ProgressEvent<FileReader>) => {
      if (e.target && typeof e.target.result === 'string') {
        setCsvContent(e.target.result);
      }
    };
    reader.readAsText(file);
  };
  const processLetterboxdData = () => {
    if (!csvContent) return;
    setIsProcessing(true);
    try {
      // Parse the CSV
      const lines = csvContent.trim().split('\n');
      const headers = lines[0].split(',').map(header => header.trim());
      // Find the required columns based on the Letterboxd format
      const dateIndex = headers.findIndex(h => h === 'Date');
      const nameIndex = headers.findIndex(h => h === 'Name');
      const yearIndex = headers.findIndex(h => h === 'Year');
      const ratingIndex = headers.findIndex(h => h === 'Rating');
      if (nameIndex === -1 || yearIndex === -1 || ratingIndex === -1) {
        alert('Could not find required columns (Name, Year, Rating) in the CSV');
        setIsProcessing(false);
        return;
      }
      // Process each movie
      const importedMovies = [];
      for (let i = 1; i < lines.length; i++) {
        // Handle commas within quoted fields
        let values = [];
        let inQuotes = false;
        let currentValue = '';
        for (let char of lines[i]) {
          if (char === '"' && inQuotes) {
            inQuotes = false;
          } else if (char === '"' && !inQuotes) {
            inQuotes = true;
          } else if (char === ',' && !inQuotes) {
            values.push(currentValue);
            currentValue = '';
          } else {
            currentValue += char;
          }
        }
        values.push(currentValue); // Add the last value
        if (values.length <= Math.max(nameIndex, yearIndex, ratingIndex)) continue;
        const name = values[nameIndex].trim().replace(/^"|"$/g, '');
        const yearStr = values[yearIndex].trim();
        const ratingStr = values[ratingIndex].trim();
        const date = dateIndex >= 0 ? values[dateIndex].trim() : null;
        // Skip entries without ratings
        if (!ratingStr) continue;
  // Convert rating (Letterboxd uses 0.5-5 scale, we use 0.5-5)
  let rating = parseFloat(ratingStr);
  if (isNaN(rating)) continue;
  // Clamp to 0.5-5 range
  rating = Math.max(0.5, Math.min(5, rating));
        // Create a movie object
        const movieData = {
          title: name,
          year: parseInt(yearStr) || 0,
          userRating: rating,
          watchedDate: date
        };
        importedMovies.push(movieData);
      }
      // Call the import function with the processed data
      const results = onImport(importedMovies);
      setImportResults(results);
    } catch (error) {
      console.error('Error processing Letterboxd data:', error);
      alert('Error processing the CSV file. Please check the format.');
    } finally {
      setIsProcessing(false);
    }
  };
  return <div className="bg-white p-6 rounded-lg shadow-md mb-6">
      <h2 className="text-2xl font-bold mb-4">Import Letterboxd Ratings</h2>
      <div className="mb-4">
        <label className="block text-gray-700 mb-2">
          Upload your Letterboxd CSV export:
        </label>
        <input type="file" accept=".csv" onChange={handleFileUpload} className="block w-full text-sm text-gray-500
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-md file:border-0
                    file:text-sm file:font-semibold
                    file:bg-blue-50 file:text-blue-700
                    hover:file:bg-blue-100" />
      </div>
      {csvContent && <button onClick={processLetterboxdData} disabled={isProcessing} className="flex items-center px-4 py-2 rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400">
          {isProcessing ? 'Processing...' : 'Import Ratings'}
        </button>}
      {importResults && <div className="mt-4 p-4 bg-blue-50 rounded-md">
          <p className="font-medium">Import complete!</p>
          <p>Successfully imported {importResults.matched} movie ratings.</p>
          {importResults.unmatched > 0 && <p className="text-amber-700">
              {importResults.unmatched} movies couldn't be matched to our
              database.
            </p>}
        </div>}
      <div className="mt-4 text-sm text-gray-600">
        <p>To export your ratings from Letterboxd:</p>
        <ol className="list-decimal ml-5 mt-2">
          <li>Go to your Letterboxd account settings</li>
          <li>Click on "Import & Export"</li>
          <li>Under "Export Your Data", click "Export Your Ratings"</li>
          <li>Upload the downloaded CSV file here</li>
        </ol>
      </div>
    </div>;
}