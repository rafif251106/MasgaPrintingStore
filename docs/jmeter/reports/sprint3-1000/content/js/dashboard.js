/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 99.9875, "KoPercent": 0.0125};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.6393125, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9945, 500, 1500, "FE - Pengaturan Toko & Libur (PPL-14)"], "isController": false}, {"data": [0.411, 500, 1500, "API - Admin Notifikasi Stats (PPL-15)"], "isController": false}, {"data": [0.9875, 500, 1500, "FE - Daftar Pesanan Admin (PPL-13)"], "isController": false}, {"data": [0.995, 500, 1500, "FE - Email Pelanggan (PPL-15)"], "isController": false}, {"data": [0.3715, 500, 1500, "API - Status Toko Libur (PPL-14)"], "isController": false}, {"data": [0.741, 500, 1500, "FE - Riwayat Pesanan (PPL-10)"], "isController": false}, {"data": [0.2365, 500, 1500, "API - Admin Daftar Pesanan (PPL-13)"], "isController": false}, {"data": [0.3775, 500, 1500, "API - Admin Auto Cancel Stats (PPL-16)"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 8000, 1, 0.0125, 786.7313750000008, 36, 5423, 623.0, 1871.9000000000005, 2263.8499999999995, 3743.8499999999967, 120.49463045803022, 2673.563542796304, 22.340589957713917], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["FE - Pengaturan Toko & Libur (PPL-14)", 1000, 0, 0.0, 121.71900000000014, 36, 1669, 61.0, 287.79999999999995, 338.0, 572.2600000000007, 16.714581801163337, 434.00782764758975, 2.644299074012168], "isController": false}, {"data": ["API - Admin Notifikasi Stats (PPL-15)", 1000, 0, 0.0, 1081.9700000000014, 235, 2342, 899.5, 1885.9, 2004.8999999999999, 2268.99, 15.500271254746957, 7.326300085251492, 3.9053417809811672], "isController": false}, {"data": ["FE - Daftar Pesanan Admin (PPL-13)", 1000, 0, 0.0, 140.6979999999998, 37, 1593, 62.5, 336.9, 395.94999999999993, 689.5900000000004, 16.726044123304398, 630.0851094301437, 2.5154402294813254], "isController": false}, {"data": ["FE - Email Pelanggan (PPL-15)", 1000, 0, 0.0, 109.75100000000008, 36, 1265, 57.0, 254.89999999999998, 286.94999999999993, 522.6900000000003, 16.70871693762636, 433.15390608030214, 2.4802001704289127], "isController": false}, {"data": ["API - Status Toko Libur (PPL-14)", 1000, 0, 0.0, 1224.9609999999986, 162, 4014, 1078.0, 1987.8, 2079.7999999999997, 2399.92, 16.167103178452486, 10.75175514113881, 2.2419225110744656], "isController": false}, {"data": ["FE - Riwayat Pesanan (PPL-10)", 1000, 1, 0.1, 643.8399999999993, 108, 4777, 168.0, 1803.8, 2346.7499999999995, 3786.4500000000016, 16.548072149594574, 495.8194463118484, 2.30860150690882], "isController": false}, {"data": ["API - Admin Daftar Pesanan (PPL-13)", 1000, 0, 0.0, 1887.1130000000007, 350, 5423, 1587.0, 3296.2999999999997, 3882.8999999999996, 4939.96, 15.529397148802683, 875.2055825270987, 3.7155295912662667], "isController": false}, {"data": ["API - Admin Auto Cancel Stats (PPL-16)", 1000, 0, 0.0, 1083.7989999999995, 377, 2202, 889.5, 1846.0, 1906.0, 2031.93, 15.572443004858602, 7.588524472094183, 3.9995629983181766], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 1, 100.0, 0.0125], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 8000, 1, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 1, "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["FE - Riwayat Pesanan (PPL-10)", 1000, 1, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
