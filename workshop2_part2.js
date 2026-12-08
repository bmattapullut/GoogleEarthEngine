// COMPUTATION IN EARTH ENGINE
Map.setOptions('SATELLITE')
var srtm = ee.Image("CGIAR/SRTM90_V4")
Map.addLayer(srtm, {palette: ['black', '#f84001', '#ff9407', 'yellow', 'white', 'brown'], min: 0, max: 2500}, 'srtm')

//there was an error in the srtm data collection when deployed in space. it can be fixed in google engine
//adding the value 10 to each pixel as there was 10 m discrepancy
//var srtm_fixed = srtm.add(10)
//Map.addLayer(srtm_fixed, {palette: ['black', '#f84001', '#ff9407', 'yellow', 'white', 'brown'], min: 0, max: 2500}, 'srtm_fixed')

//finding the snow line
/*for e.g if the snow starts at 1800m at mount egmont, 
saying 2480>1800, 1 if true
                  0 if false */
                
var snow_line = srtm.gt(1800).selfMask(); // selfMask removes all the zeros
var tree_line = srtm.gt(1015).selfMask();
Map.addLayer(snow_line, {palette: ['black', 'pink']}, 'snow threshold')
Map.addLayer(tree_line, {palette: ['black', 'green']}, 'tree threshold')

// Calculate Slope
var slope = ee.Terrain.slope(srtm)
Map.addLayer(slope, {palette: ['black', 'white']}, 'slope')

//finding the average elevation within the boundary of the national park of the mount egmont
//using reduce tool to do the mathematical calculation in the boundary


//Finding Taranaki NP
var protected_areas = ee.FeatureCollection('WCMC/WDPA/current/polygons')
var taranaki = protected_areas.filter(ee.Filter.eq('NAME', 'Egmont National Park'));
Map.addLayer(taranaki, {color: 'orange'}, 'Mt Taranaki')

//using the .reduceRegion() function
//getting the mean value
//Apply a spatial reducer to estimate mean slope
var slopeOutput = slope.reduceRegion({
  reducer: ee.Reducer.mean(), // we compute the mean of all slope pixel values in the national park
  geometry: taranaki,
  scale:90 // pixel size in metres - get this from the metadata (ie. search for it)
})
print ('slopeOutput', slopeOutput)

//see if the geometry function in reducer function 
// Try clipping to see if it's any different.
var taranakiSlope = slope.clip(taranaki)
Map.addLayer (taranakiSlope, {palette: ['white', 'darkred', 'black'], min:0, max:45}, 'taranaki slope')

var slopeOutput2 = taranakiSlope.reduceRegion({
  reducer: ee.Reducer.mean(), // we compute the mean of all slope pixel values in the national park
  geometry: taranaki,
  scale:90}) // pixel size in metres - get this from the metadata (ie. search for it)
print ('slopeOutput2', slopeOutput2) // same answer

//maximum and minimum elevation values of the national park
// Maximum
//Use reduce regions with a different reducer (Max)
var elevOutput_Max = slope.reduceRegion({
  reducer: ee.Reducer.max(), // we compute the max of all pixel values in the national park
  geometry: taranaki,
  scale:90 // pixel size in metres - get this from the metadata (ie. search for it)
})
print ('elevOutput_Max', elevOutput_Max)

//Minimum
// Use reduce regions with a different reducer (min)
var elevOutput_Min = slope.reduceRegion({
  reducer: ee.Reducer.min(), // we compute the min of all slope pixel values in the national park
  geometry: taranaki,
  scale:90 // pixel size in metres - get this from the metadata (ie. search for it)
})
print ('elevOutput_Min', elevOutput_Min)


//Using ee.Reducer function
//runs the code more efficiently
// Use reduce regions with a different reducer
var elevOutput_MinMax = slope.reduceRegion({
  reducer: ee.Reducer.minMax(), // we compute the mean of all slope pixel values in the national park
  geometry: taranaki,
  scale:90 // pixel size in metres - get this from the metadata (ie. search for it)
})
print ('elevOutput_MinMax', elevOutput_MinMax)

// Get area of >1500m
var areaGt1500m = elevGt1500 // binary 1 == yes
  .multiply (ee.Image.pixelArea()) // get the area of each pixel
  .reduceRegion({
  reducer: ee.Reducer.sum(), // sum all pixel areas together
  geometry: taranaki,
  scale:90 
})
print ('The area of Taranaki above 1500m (m2)', areaGt1500m) // in square metres
print ('The area of Taranaki above 1500m (km2)', ee.Number(areaGt1500m.get('elevation')).divide(1000 * 1000)) // in square metres



//Correction by professor
//Imports
var elevation = ee.Image("CGIAR/SRTM90_V4")
var protected_areas = ee.FeatureCollection("WCMC/WDPA/current/polygons")

//reducer in space
//reducing all the pixel values inside mt taranaki to just one number (spatial reducer)
//gor the average slope to be 10 degrees
// replaced srtm to elevation since srtm eventually shows the elevation
//changed reducer.max to reducer.count to give count
// replaced reducer.max to reducer.minMax which gives both min and max results together


//using the image.reduceRegions - image has elevation, slope and other aspects or climate data layered over each other for each month 
// climate data layer would have 12 layers for each month - like one pixel would have 12 layers of the min, max and avg data for each month for that point


//3.7 Image Reducers- reducers in time
var dataset = ee.ImageCollection('WORLDCLIM/V1/MONTHLY'); //WorldClim Climatology V1 - 
print (dataset) // 12 images where each one is a month - each image is for a month
//each image has four elements - avg, min, max, precision


// Get two months
var jan_climate = ee.Image ("WORLDCLIM/V1/MONTHLY/01") // getting the image for first month only
var july_climate = ee.Image ("WORLDCLIM/V1/MONTHLY/07")


// Select their average temperature bands
var jan_climate_avg = jan_climate.select('tavg').multiply(0.1) // get average band - getting the avereage data only for january
//it gives the tavg as 270 for townsville - this is where the scale (from the bands in the Climatology info) comes into play
//have to add.multiply(0.1) next to tavg to get correct temperature
var july_climate_avg = july_climate.select('tavg').multiply(0.1)


// Set vis parameters
var meanTemperatureVis = {
  min: -40,
  max: 30,
  palette: ['blue', 'purple', 'cyan', 'green', 'yellow', 'red'],
}; //one master colour palette 

Map.addLayer(jan_climate_avg, meanTemperatureVis, 'janClimate') 
Map.addLayer(july_climate_avg, meanTemperatureVis, 'julyClimate')
// Inspect them!

// Note the pixel scaling error and fix it
// Need to divide all pixel values by 10, or multiply by .1 (.multiply(0.1)


// We want to reduce to get the yearly average
var annualMeanTemperature = dataset
  .select('tavg')
  .mean() // this is the reducer // gives the average values of the 12 numbers from the single inputs for each 12 months
  //give the mean value for every tavg in each pixel
  .multiply(0.1); // scale pixels to real values
  .rename('ann_avg_t') // tells google engine to give the output as the annual average temperature
//how the rngine gives a cloud free maps as they use the same methods and remove the high values (white clouds)
Map.setCenter(71.7, 52.4, 3);
Map.addLayer(annualMeanTemperature, meanTemperatureVis, 'Mean Annual Temperature');

var dataset = ee.ImageCollection('LANDSAT/LC08/C02/T1_TOA')
  .filterDate('2017-01-01', '2017-12-31'); // only images from 2017
var trueColour = dataset.select(['B4', 'B3', 'B2']);
var trueColourVis = {
  min: 0.0,
  max: 0.4,
};
Map.setCenter(146.746, -19.529, 9);
Map.addLayer(trueColour, trueColorVis, 'True Colour Landsat');

// Let's use reduce these
var LandsatMedian = trueColour.median()
Map.addLayer(LandsatMedian, trueColorVis, 'True Color Median');

