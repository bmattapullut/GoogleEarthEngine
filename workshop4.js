//using pixel number to assign the type of benthic material

// Global Variables
var distance = 800 // metres we are allowed to snorkel from the station

Map.setOptions('SATELLITE')
//navigating to the stations
//use the search bar or thefunction .setCenter() to zoom

//Map.setCenter( 146.49992691, -18.63411616, 17) // zoom

//building a featureCollection from the stations
var field_stations = ee.FeatureCollection([Agalega, Heron, Hamilton, Lizard, Daydream, Orpheus, Moorea, Mauritius, Aldabra, Rodrigues])
print (field_stations)
Map.addLayer(field_stations, {color: 'white'}, 'Field Stations')
// Map.setCenter(field_stations)

//import ACA data and checking it out
var allencoral = ee.Image("ACA/reef_habitat/v2_0")
print (allencoral)
Map.addLayer(allencoral)

//selecting the appropriate band to access benthic 
var benthic = ee.Image ("ACA/reef_habitat/v2_0").select(['benthic'])
print ('Benthic Image details:', benthic)
Map.addLayer(benthic, {}, 'Benthic Habitat')

//building binary image where 1 = coral/algae and 0= everything else
var coralAlgae = benthic.eq(15);

// Print the binary image to inspect its properties
print('Coral/Algae Binary Image:', coralAlgae);

// Add the binary layer to the map (using a simple binary palette)
Map.addLayer(coralAlgae.updateMask(coralAlgae), {min: 0, max: 1, palette: ['red']}, 'Coral/Algae Binary Mask');

// Mask all 0 values.
var coralAlgaeMasked = coralAlgae.selfMask();

// Print and visualize the final masked coral/algae layer
print('Masked Coral/Algae Image:', coralAlgaeMasked);

Map.addLayer(coralAlgaeMasked, {min: 1, max: 1, palette: ['cyan']}, 'Coral/Algae Only');

//Buffering
//bufferused to clip coral raster to a distance surrounding the station
//buffer works on features and not feature collection

// Make a buffer
// Your code here (hint: buffer will only work on one feature - use // .first() to select only the first feature in your image collection to // try out a buffer:
var buffered = ee.Feature(field_stations.first()) // buffers only one feature.
print ('Buffered one:', buffered)

// write a function that applies a buffer
// To run as a .map - looping over all stations - we will need to make a function
var bufferer = function (feature) {
  var buffered = feature.buffer(800)
  return buffered;
}

// Use .map to work one station at a time across the whole collection
var bufferedStations = field_stations.map(bufferer);
//map lets engine loop and do the buffer for each feature as it can only do for one feature instead of a feature collection

// Add them to the map to inspect your work
Map.addLayer(bufferedStations, {color: 'yellow'}, 'Buffered Stations');

// Compute area of coral within buffer
// 1. Generate an image where each pixel value equals its area in square meters
var pixelArea = ee.Image.pixelArea();

// 2. Multiply the pixel area by the binary coral/algae mask 
// (non-coral pixels become 0, coral pixels retain their pixel area)
var coralAreaImage = coralAlgae.multiply(pixelArea);

// 3. Sum the coral pixel areas inside each buffered station using reduceRegions
var coralAreas = coralAreaImage.reduceRegions({
  collection: bufferedStations,
  reducer: ee.Reducer.sum(),
  scale: 5 // Matches the 5-meter resolution of the Allen Coral Atlas
});

// Print the resulting feature collection with the new area property to the console
print('Coral Area per Station (sq meters):', coralAreas);

// Optionally add the results to the map or inspect properties
Map.addLayer(coralAreas, {color: 'magenta'}, 'Stations with Coral Area Data');

// Compute area of coral within buffer
var coral_area = coralAlgae // binary 1 == coral
  .multiply (ee.Image.pixelArea()) // get the area of each pixel
   .reduceRegions({
  reducer: ee.Reducer.sum(), // sum all pixel areas together
  collection: bufferedStations,
  scale:5 
})

// Check it out using addLayer and print
print(coral_area, 'coral area');
Map.addLayer(coral_area, {color: 'yellow'}, 'Coral Area Around Stations');

//finding Which research station from your analysis had the most reef area nearby? with the area in m2
// Sort the feature collection by the 'sum' property in descending order (false = descending)
var sortedStations = coral_area.sort('sum', false);

// Get the first feature (the station with the largest coral area)
var topStation = sortedStations.first();

// Print the top station's details and total coral area in square meters
print('Station with the most coral area:', topStation);
