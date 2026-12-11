// This function gets called every time when the page is first loaded as the user left clicks on the extension icon
$(function(){
	// Read quicklinks from memory when user goes to options page
	chrome.storage.sync.get(['quicklinks'], function(result){
		let quicklinks=result.quicklinks;
		if (!quicklinks) {
			console.log('nothing read');
		}
		//  display the quicklinks
		checkAndDrawTable(quicklinks);
	});

	// Add a onlick function to button with id "linkSubmit".  This does the error checking to make sure linkName and linkURL are provided and valid
	$('#linkSubmit').click(function() {
		//var name=document.getElementById('linkName').value;
		var name=$('#linkName').val();
		var url=$('#linkURL').val();
		//var url=document.getElementById('linkURL').value;
		//alert(name);
		//alert(url);
		if (name.length <= 0){
			alert("Add a name to continue.");
		}
		else if (validURL(url)) {
			addQuickLink({'linkName': name,'linkURL':url});
		}
		else {
			alert("Invalid URL. Try again.");
		}

	});

	//  Add an onclick function on button with id "exportql" to export the saved links to a JSON file.
	$('#exportql').click(function() {
		var list;
		var json = '{ \n"quicklinks": [\n';

		chrome.storage.sync.get(['quicklinks'], function(result) {
			list = result.quicklinks;
			//console.log(list);

			for (i=0; i < list.length; i++) {
				console.log(list[i]);
				json += '{"' + "linkName" + '":' + '"' + list[i].linkName + '",';
				if (i + 1 != list.length)	json += '"' + "linkURL" + '":' + '"' + list[i].linkURL + '"},\n';
				else 	json += '"' + "linkURL" + '":' + '"' + list[i].linkURL + '"}\n';
			}
			json += "]\n }";
			console.log(json);

			var blob = new Blob([json], {type: "application/json"});
			var url = window.URL.createObjectURL(blob);

			//Download the file as SchoolCaddy.json.  On windows it's creating a random filename rather than using this filename
			// On mac, it saves with the filename specified.
			chrome.downloads.download({
				url: url,
				filename: 'SchoolCaddy.json'
			});
		});

	});

	// This function is fired when a file is selected in the "fileinput" control
	document.getElementById('fileinput').addEventListener('change', function(event){
		var uploadedFile = event.target.files[0];

		var reader = new FileReader();
		var quicklinks = null;

		reader.onload = function(e) {

			var jsonData = JSON.parse(e.target.result);
			quicklinks = jsonData.quicklinks;
			//alert(jsonObj);
			//alert(jsonObj.quicklinks);
			chrome.storage.sync.get(['quicklinks'], function(result) {
				list = result.quicklinks;
				if (!list)
					replaceQuickLinks(quicklinks);
				else if ((list.length > 0) && (quicklinks.length > 0)) {
					if (confirm("Loading quicklinks from file will delete your current list and import the new set. Do you wish to continue?")) {
						replaceQuickLinks(quicklinks);
					}
				}
				else {
					replaceQuickLinks(quicklinks);
				}
			});
		}
		reader.readAsText(uploadedFile);
	}, false);

});


// This function actually saves the quicklink values typed into the controls into chrome storage
function addQuickLink(target){
	console.log(target.linkName);
	console.log(target.linkURL);
	chrome.storage.sync.get(['quicklinks'], function(result) {
		let ql = result.quicklinks;
		if (!ql) {
			ql = [];
		}
		let found = ql.find(dest => dest.linkURL === target.linkURL);
		if (found) {
			alert("This QuickLink already exists.");
			return;
		}
		if (!target.linkURL.includes("://")){
			alert("Please provide an absolute URL (https://, http://, chrome://) and try again.");
			return;
		}
		ql.push(target);
		if (ql.length > 0) {
			chrome.storage.sync.set({'quicklinks': ql}, function(){
				$('#linkURL').val('');
				$('#linkName').val('');
				console.log("Saved");
			});
		}
		checkAndDrawTable(ql);
	});

}

// When quicklinks are loaded from a file, this function updates the quicklinks saved in storage and redraws the table on the options page
function replaceQuickLinks(quicklinks) {
	chrome.storage.sync.set({'quicklinks': quicklinks}, function(){
				console.log("Updated");
		});
	checkAndDrawTable(quicklinks);
}

// Displays status if quicklinks are empty
function checkAndDrawTable(quicklinks) {
    if (!quicklinks) {
	var div = document.getElementById('qlStatus');
	div.innerHTML = "No QuickLinks Defined.  Add QuickLink Above to Complete Setup.";
	$('#qlDiv').hide();
        return;
	}

    if (quicklinks.length > 0){
	var div = document.getElementById('qlStatus');
        div.innerHTML = "";
        $('#qlDiv').show();
    }
    else {
        var div = document.getElementById('qlStatus');
        div.innerHTML = "No QuickLinks Defined.  Add QuickLink Above to Complete Setup.";
        $('#qlDiv').hide();
    }
    // drawTable actually draws the table that shows the list of quicklinks
	drawTable(quicklinks);
}

// draw the entire table by creating rows (tr) and cells or columns (td) with checkboxes
function drawTable(quicklinks){
	let tbody = document.getElementById('qlTableBody');
	$('#qlTableBody').empty();
	var index = 0;
	quicklinks.forEach((object) => {
		let tr = document.createElement('tr');
		let td0 = document.createElement('td');
		var checkbox = document.createElement('input');
		checkbox.type = "checkbox";
		checkbox.id = "ql" + index;
		checkbox.name = "qlcheckbox";
		checkbox.value = index++;
		td0.appendChild(checkbox);
		tr.appendChild(td0);
		let td = document.createElement('td');
		td.appendChild(document.createTextNode(object.linkName));
		tr.appendChild(td);
		let td1 = document.createElement('td');
		td1.appendChild(document.createTextNode(object.linkURL));
		tr.appendChild(td1);
		tbody.appendChild(tr);
	});
	// defines and executes the code below when button with id "deleteql" is clicked.  This button deletes selected quicklinks
	var button = document.getElementById("deleteql");
	button.onclick = function(){
		    chrome.storage.sync.get(['quicklinks'], function(result){
            let quicklinks = result.quicklinks;
            if (quicklinks && quicklinks.length > 0) {
                var inputElements = document.getElementsByName('qlcheckbox');
                //alert("number of checkboxes " + inputElements.length);
                for(var i=inputElements.length-1; i >= 0; i--){
                    if(inputElements[i].checked){
                        checkedValue = inputElements[i].value;
                        if (checkedValue){
                            //alert("deleting index " + i);
                            quicklinks.splice(i, 1);
                        }
                    }
                }
            }
			// when deleted, the updated list is stored in chrome storage before being displayed by checkAndDrawTable
            chrome.storage.sync.set({'quicklinks': quicklinks}, function(result){
            });
            checkAndDrawTable(quicklinks);
        });

	}
}

// this function validates the URL.  This code was found in stackoverflow
function validURL(str) {
  var pattern = new RegExp('^(https?:\\/\\/)?'+ // protocol
    '((([a-z\\d]([a-z\\d-]*[a-z\\d])*)\\.)+[a-z]{2,}|'+ // domain name
    '((\\d{1,3}\\.){3}\\d{1,3}))'+ // OR ip (v4) address
    '(\\:\\d+)?(\\/[-a-z\\d%_.~+]*)*'+ // port and path
    '(\\?[;&a-z\\d%_.~+=-]*)?'+ // query string
    '(\\#[-a-z\\d_]*)?$','i'); // fragment locator
  return !!pattern.test(str);
}
