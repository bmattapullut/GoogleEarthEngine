//replace the ecoregions by the grids - pg 52
//filter grids to the coast - not ecoregions - 4.3.2

// Population
var population = ee.ImageCollection("CIESIN/GPWv411/GPW_Population_Count")
print (population)

//pulling the images for the years we want
//import two images for start and end
var population_2000 = ee.Image('CIESIN/GPWv411/GPW_Population_Count/gpw_v4_population_count_rev11_2000_30_sec')
var population_2015 = ee.Image('CIESIN/GPWv411/GPW_Population_Count/gpw_v4_population_count_rev11_2015_30_sec')
print (population_2000)

//visualisation
var population_vis = {
  'max': 1000.0,
  'palette': [
    'ffffe7',
    '86a192',
    '509791',
    '307296',
    '2c4484',
    '000066'
  ],
  'min': 0.0
};
Map.addLayer(population_2000, population_vis, 'population_count_2000');
Map.addLayer(population_2015, population_vis, 'population_count_2015');

//Importing nightlights data
// Nightlights
var nl = ee.ImageCollection("NOAA/DMSP-OLS/NIGHTTIME_LIGHTS")
print (nl)

//Get 2 images of interest
// get two images for start and end
var nl_2000 = ee.Image ('NOAA/DMSP-OLS/NIGHTTIME_LIGHTS/F142000')
var nl_2013 = ee.Image ('NOAA/DMSP-OLS/NIGHTTIME_LIGHTS/F182013');
print (nl_2000)
print (nl_2013)

//selecting the band for avg_vis and changing it to nightlight
var nl_2000 = ee.Image ('NOAA/DMSP-OLS/NIGHTTIME_LIGHTS/F142000').select(['avg_vis'], ['nightlight']) //select and rename
var nl_2013 = ee.Image ('NOAA/DMSP-OLS/NIGHTTIME_LIGHTS/F182013').select(['avg_vis'], ['nightlight'])
print ('nightlight 2000 processed', nl_2000)
var nighttimeLightsVis = {
  'max': 50.0,
  'palette': [
    'black', 'white'
  ],
  'min': 0.0
};
Map.addLayer(nl_2000, nighttimeLightsVis, 'Nighttime Lights 2000');
Map.addLayer(nl_2013, nighttimeLightsVis, 'Nighttime Lights 2013');


//Structuring our analysis
// grids
// NOTE: Remember to substitute ‘ecoregions’ for the worldgrid_xdeg data!

// Here it is for the 5 degree grid option:
var grid = ee.FeatureCollection('users/murrnick/mb5370/worldgrid_5deg'); // 5 degree grid
Map.addLayer(grid, {color:'white'}, '5 Degree Grid', false, 0.4)

// Import a coastline
var coast = ee.FeatureCollection('projects/UQ_intertidal/dataMasks/naturalEarthCoastline_v1')
Map.addLayer(coast, {color:'yellow'}, 'coast') //coastline dataset

//coastgrids
var coastgrid = grid
   // .filter(ee.Filter.bounds(geometry)) // only a test for deletion
    .filter(ee.Filter.bounds(coast))
Map.addLayer(coastgrid, {color: '#0090fe'}, 'coastgrid')


//finding the change in population over the years
var pop_change = population_2015
  .subtract(population_2000)
  .clip(coastgrid) // remember this should be your grid
Map.addLayer (pop_change, {palette:  ['red', 'black', 'lime'], min: -500, max: 500}, 'pop_change', true, 0.9)

//finding the change in nightlight over the years 
//var nl_change = nl_2013.subtract(nl_2000) //the change will show the difference btw the two values
//Map.addLayer(nl_change, {min:-5, max:20, palette: ['darkred', 'black', 'yellow']}, 'nl_change', true, 0.6)

var nl_change = nl_2013
  .subtract(nl_2000)
  .clip(coastgrid) // clip it to the coastal ecoregions/grids
Map.addLayer (nl_change, {palette:  ['red', 'black', 'lime'], min: -50, max: 50}, 'nl_change', true, 0.9)

//calculating the average change for the two variables
//using reduceRegions with mean reducer to get mean change in nightlights per grid
// using regions instead of region will allow to reduce over several features in ImageCollection

// average change in nightlights per grid
var nl_changePerGrid = nl_change.reduceRegions({
  collection: coastgrid,  //thr regions to reduce over
  reducer: ee.Reducer.mean(),  //find mean value in region
  scale: 1000, // note computing at a larger scale for speed - resolution of nl change at which it is documented at
  //much coarser resolution
});
print (nl_changePerGrid.first()) // look at properties of the first one
//print (nl_changePerGrid)
//Map.addLayer(nl.change_PerGrid) // the engine will not run it because it is too big - easier to export it


//export
// Export the result
// Approx 10-20 minute export for scale = 1000.
// Export the result to asset
//Export.table.toAsset({
//  collection: pop_change, //
//  description: 'export_pop_toAsset',
//  assetId:'pop_change'
//});

Export.table.toAsset({
  collection: nl_changePerGrid, //
  description: 'export_nl_toAsset',
  assetId:'nl_changePerGrid'
});

//CORRECTIONS IN CLASS
//W3 correction
//set options
//load any libraries needed
//var snazzy = require("users/aazuspan/snazzy:styles");


//analysing the features inside each grid
//false is used to turn off the layers turned off automatically
//0.4 is the opacity of the grid that it puts the opacity automatically to 0.4

// the feature of the worldgrid has 2304 features but it doesn't have an object inside the grid i.e. if you click on it there would be nothing inside
// it is simply a grid

// the minimum value of the pixel for the nightlight, click on the inspector and select an area with no light e.g. ocean
// the max value of the pixel for the nightlight, select and area with the brightest light e.g. singapore
// cheat sheet select the settings function in the layer section and set the range 
// Map.addLayer(nl_2000, {palette: ['black', 'yellow', min:5, max:60}, 'nl_2000', true, 0.6]

//coastline
//each grid that touch the coastline are going to be selected and those no would be discarded


//var nl_change = nl_2013.subtract(nl_2000) //the change will show the difference btw the two values
//Map.addLayer(nl_change, {min:-5, max:20, palette: ['darkred', 'black', 'yellow']}, 'nl_change', true, 0.6)


//use reducer to see the hotspots with the biggest average change
//reduce_regions 





