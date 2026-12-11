// This function gets called every time when the page is first loaded as the user left clicks on the extension icon
$(function(){
	//Read quicklinks from the chrome storage when the page first displays
	chrome.storage.sync.get(['quicklinks'], function(result){
		let quicklinks=result.quicklinks;
		if (!quicklinks) {
			console.log('nothing read');
		}
		// Draw the table that displays the quicklinks
		checkAndDrawTable(quicklinks);
	});

	// Add a click callback function to the button with id "manageurls"
	var button = document.getElementById("manageurls");
	button.onclick = function(){
		// open the options page
		chrome.runtime.openOptionsPage();
	}
});

// Check to see if there are quicklinks saved in the chrome storage and display in the table
function checkAndDrawTable(quicklinks) {
    // If its the first time the extension is being run and nothing was ever saved in chrome memory before, don't go any further,
	// and show a message, "No QuickLinks Defined"
	if (!quicklinks) {
		var div = document.getElementById('qlStatus');
		div.innerHTML = "No QuickLinks Defined.  Add QuickLink to Complete Setup.";
		$('#qlDiv').hide();
        return;
	}
    // If there are quicklink saved in memory, when the number of quicklinks is greater than 0, hide the error message,
	// "No QuickLinks Defined," and draw them in the table.
	if (quicklinks.length > 0){
	var div = document.getElementById('qlStatus');
        div.innerHTML = "";
        $('#qlDiv').show();
    }
	// If the list in memory is empty give the error message "No QuickLinks Defined"
    else {
        var div = document.getElementById('qlStatus');
        div.innerHTML = "No QuickLinks Defined.  Add QuickLink to Complete Setup.";
        $('#qlDiv').hide();
    }
	// Actual drawing of table happens in drawTable to which we pass the list of quicklinks to display
    drawTable(quicklinks);
}

// This function draws the complete table in the div identify by qlTableBody
function drawTable(quicklinks){
	let tbody = document.getElementById('qlTableBody');
	$('#qlTableBody').empty();
	var index = 0;
	quicklinks.forEach((object) => {
		// Create a row (tr) for each element
		let tr = document.createElement('tr');
		// then add cells (td) to the row with a checkbox in the beginning and an image icon in the last cell
		let td0 = document.createElement('td');
		var checkbox = document.createElement('input');
		checkbox.type = "checkbox";
		checkbox.id = "ql" + index;
		checkbox.name = "qlcheckbox";
		//checkbox.value = index++;
		checkbox.value = object.linkURL;
		td0.appendChild(checkbox);
		tr.appendChild(td0);
		let td = document.createElement('td');
		td.appendChild(document.createTextNode(object.linkName));
		tr.appendChild(td);
		let img = document.createElement('img');
		img.src = chrome.runtime.getURL('images/open1.png');
		//  The image icon click function is defined below to open the link
		img.onclick = function(){
			//alert('opening url '+ encodeURI(object.linkURL));
			var url = object.linkURL;
			var tabs = [];

			if (url.includes("://"))  {
				chrome.tabs.create({ url: encodeURI(url) , active: false }, function(tab) {
					tabs.push(tab.id);
					groupTabs(tabs);
				});
		    }
			else
				{chrome.tabs.create({ url: "http://" + url }, function(tab) {
					tabs.push(tab.id);
					groupTabs(tabs);
				});
			}

		};
		let td2 = document.createElement('td');
		td2.appendChild(img);
		tr.appendChild(td2);
		tbody.appendChild(tr);
	});
	// The code below controls what happens when someone clicks "Open Selected" button
	var button = document.getElementById("openql");
	// callback function of the button onclick opens the tabs based on checkbox that is selected
	button.onclick = function(){
		var inputElements = document.getElementsByName('qlcheckbox');
		//find each checkbox that is checked and open the URL
		var tabs = [];
		for(var i=inputElements.length-1; i >= 0; i--){
			// Open the URL for each checkbox that is "checked"
			if(inputElements[i].checked){
				checkedValue = inputElements[i].value;
				if (checkedValue){
					if (checkedValue.includes("://") || checkedValue.includes("://")) {
						chrome.tabs.create({ url: checkedValue, active: false }, function(tab) {
							tabs.push(tab.id);
							if (document.querySelectorAll('input[name="qlcheckbox"]:checked').length == tabs.length)
							{groupTabs(tabs);}
						});
					}
					else {
						chrome.tabs.create({ url: "http://" + checkedValue }, function(tab) {
							tabs.push(tab.id);
							if (document.querySelectorAll('input[name="qlcheckbox"]:checked').length == tabs.length)
							{groupTabs(tabs);}
						});
					}
				}
			}
		}
	}
	// The code below defines what happens when someone clicks "Open All" button
	var button1 = document.getElementById("openallql");
	button1.onclick = function(){
		var inputElements = document.getElementsByName('qlcheckbox');
		var tabs = [];
		// for every item in the list, open the tab
		for(var i=inputElements.length-1; i >= 0; i--){
			checkedValue = inputElements[i].value;
				if (checkedValue.includes("://") || checkedValue.includes("://"))
					{chrome.tabs.create({ url: checkedValue, active: false }, function(tab) {
						tabs.push(tab.id);
						console.log(inputElements.length == tabs.length);
						if (inputElements.length == tabs.length) {
							groupTabs(tabs);
						}
					});}
				else
					{chrome.tabs.create({ url: "http://" + checkedValue }, function(tab) {
						tabs.push(tab.id);
						console.log(inputElements.length == tabs.length);
						if (inputElements.length == tabs.length) {
							groupTabs(tabs);
						}
					});}
			}
	}
}

function groupTabs(tabs) {
	if (tabs.length > 0) {
		console.log(tabs);
		addTabsToGroup(tabs);
	}
}

function renameNewTabGroup(groupId) {
	console.log(groupId);
	//alert("New Group Id = " + groupId);
	chrome.tabGroups.update(groupId, { collapsed: false, color: "yellow", title: "SchoolCaddy" });
}

function addTabsToGroup(tabs) {
	// Find if the group exists
	chrome.tabGroups.query({ title: "SchoolCaddy" }, function(results) {
		console.log("results.length = " + results.length);
		// If yes, add tabs to existing groupId
		if (results.length > 0) {
			console.log("GroupId Queried = " + results[0].id);
			//alert("GroupId Queried = " + results[0].id);
			chrome.tabs.group( {groupId: results[0].id, tabIds: tabs});
		}
		else {
			chrome.tabs.group( {tabIds: tabs} , renameNewTabGroup);
		}
		// If not, create a new group
	});
}
