//Imports
var srtm = ee.Image('CGIAR/SRTM90_V4')
var protected_areas = ee.FeatureCollection('WCMC/WDPA/current/polygons')

//Add data
Map.addLayer(srtm, {min: 0, max: 2500, palette: ['black', 'blue', 'orange', 'yellow']} ),
Map.addLayer(protected_areas, {color: 'yellow'}, 'Protected Areas')

//Set centre
Map.setCenter(174, -39.298,9)

//Set Map options
Map.setOptions('SATELLITE')

//How many PAs on Earth
var no_pas = protected_areas.size() //how many protected sites are there
print ('Number of PAs:', no_pas);
//var first_pa = protected_areas.first()
//print ('First PA;', first_pa)
//var first_pa = protected_areas.sort('STATUS_YR', false).first()

//looking at the IUCN categories - filter the PAs based on IUCN categories
//How many national parks
var national_parks = protected_areas.filter(ee.Filter.eq('IUCN_CAT', 'II'));
//filtering the national parks out of all the protected areas types
//filtering the IUCN category II
print ('National parks size:', national_parks.size());
//the national_park only would not display the list since it is too big but adding .size() would give the number
Map.addLayer(national_parks, {color: 'lime'}, 'national parks'); //adding the layer to the map 
//the national park is 7612 out of 483k of all types of protected areas

//Spatial filter
//reducing all protected areas to a small number of PA type and the location we want
//reduce the data size
var countries = ee.FeatureCollection("USDOS/LSIB_SIMPLE/2017")
print ('countries', countries) 
Map.addLayer(countries) //adding it to the map

//finding no of PA in new zealand
var nz = countries.filter(ee.Filter.eq('country_co','NZ')) //filter to NZ
Map.addLayer(nz, {color: 'white'}, 'nz') //add layer to map

//Filter PAs to NZ boundary
var nz_pas = protected_areas.filter(ee.Filter.bounds (nz)) //this filter asks do you occur in the boundary pr not
print ('No of pas in NZ', nz_pas.size()) //
Map.addLayer(nz_pas, {colour: '#a12a88'}, 'NZ PAs')

//number of national parks in NZ
//var nz_np = nz_pas.filter(ee.Filter.eq('IUCN_CAT', 'II'));
//print ('No of national parks in NZ:', nz_np.size())

//alternative code
//var nz_nps = national_parks.filter(ee.Filter.bounds (nz));
//print ('No. NPs in NZ', nz_nps.size())
//Map.addLayer(nz_nps, {color: '#4a87f2'}, 'NZ National Parks')

//creating one chunk of code for the national parks in NZ instead of line of codes
var nz = ee.FeatureCollection('USDOS/LSIB_SIMPLE/2017') //import country data
    .filter(ee.Filter.eq('country_co', 'NZ')) //text filter all countries to NZ
    
var nz_nps = ee.FeatureCollection('WCMC/WDPA/current/polygons')
    .filter(ee.Filter.eq('IUCN_CAT', 'II')) //text filter NZ PAs to IUCN 2
    .filter(ee.Filter.bounds(nz)) //spatial filter PAs to NZ
    
print ('No. NPs in NZ:', nz_nps.size()) //results:18
Map.addLayer(nz_nps, {color: '#4a87f2'}, 'NZ National Parks')
    
    
