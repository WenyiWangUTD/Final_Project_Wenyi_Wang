GISC 6363 FINAL PROJECT
IC3 Cybercrime Atlas
Wenyi Wang

CONTENTS

index.html                 Main Web GIS application
slides.html                Browser-based project slides
final-project-demo.mp4     Narrated demonstration video file
submission.docx            Word document containing the intended submission URLs
app.js                     ArcGIS JavaScript application code
styles.css                 Application styles
data/                      Prepared IC3 map data and national summaries
slides/                    Presentation slide images
assets/                    Project artwork

HOW TO RUN THE WEB APP

The application uses the ArcGIS Maps SDK for JavaScript and therefore requires
an internet connection. The project data is embedded in the app, so you can
double-click index.html and use it directly from the extracted ZIP folder.

Recommended quick start:
1. Extract the ZIP file completely.
2. Double-click index.html.

If a browser or computer policy prevents local pages from running, use one of
the included local-server launchers instead:

macOS:
1. Double-click start_app.command. If macOS blocks it, right-click the file,
   choose Open, and confirm.
2. Open http://localhost:8000 in a browser if it does not open automatically.

Windows:
1. Double-click start_app.bat. Python must be installed.
2. Open http://localhost:8000 in a browser if it does not open automatically.

Manual method:
1. Open Terminal or Command Prompt in this folder.
2. Run: python3 -m http.server 8000
   On Windows, use: py -m http.server 8000
3. Visit: http://localhost:8000

STOPPING THE SERVER

Return to Terminal or Command Prompt and press Control+C.

PUBLISHING WITH GITHUB PAGES

1. Create a new public GitHub repository.
2. Upload the CONTENTS of this folder so index.html is at the repository root.
3. Open the repository's Settings > Pages.
4. Under Build and deployment, choose Deploy from a branch.
5. Select the main branch and /(root), then click Save.

The published links will use this pattern:
App:    https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/
Slides: https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/slides.html
Video:  https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/final-project-demo.mp4

NOTES

- Replace final-project-demo.mp4 with the new recording before final
  publication and submission.
- The application is a pure HTML5 and JavaScript implementation.
- It uses the project's prepared IC3 and Census-derived state-year data and
  the public ArcGIS Online state-polygon services created for the Midterm.
- Its Light Gray Canvas basemap and classed-color choropleth symbology match
  the Midterm maps.
- Selecting a state updates a linked 2016-2024 trend chart. Users can compare
  the complaint rate, complaint count, or reported loss for the active crime
  category and click a chart point to move the TimeSlider to that year.
- It programmatically adds TimeSlider, FeatureTable, LayerList, Bookmarks,
  Legend, and Home widgets.
- The ZIP is a local backup. The assignment handout separately requests URLs
  for the app, slides, and recording.
