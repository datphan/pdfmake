var pdfmake = require('../js/index'); // only during development, otherwise use the following line
//var pdfmake = require('pdfmake');

var Roboto = require('../fonts/Roboto');
pdfmake.addFonts(Roboto);

pdfmake.setUrlAccessPolicy((url) => {
    // this can be used to restrict allowed domains
    return url.startsWith('https://');
});

// eslint-disable-next-line no-unused-vars
pdfmake.setLocalAccessPolicy((path) => {
    // this can be used to restrict access to local file system
    return true;
});
function makeGenericMark(type, _structAttr, markAttr) {
    return {
        ioradOnBeforeRender: (pdfDocument, node, pageIndex) => {
            // null: no struct
            // undefined: struct with no attributes 
            const structAttr = _structAttr === null ? undefined : (_structAttr || {});
            if (structAttr) {
            node._struct = pdfDocument.struct(type, structAttr);
            pdfDocument.addStructure(node._struct);
            }

            node._mark = pdfDocument.markStructureContent(type, markAttr);

            if (node._struct) {
            node._struct.add(node._mark);
            }
            return node;
        },
        ioradOnAfterRender: (pdfDocument, node, pageIndex) => {
            pdfDocument.endMarkedContent();
            if (node._struct) {
            node._struct.end();
            }
            delete node._struct;
            delete node._mark;
            return node;
        }
    };
}

var docDefinition = {
    version: '1.5', // PDF version
	subset: 'PDF/A-3a', // Subset types: // PDF/A-1, PDF/A-1a, PDF/A-1b, PDF/A-2, PDF/A-2a, PDF/A-2b, PDF/A-3, PDF/A-3a, PDF/A-3b, PDF/UA
	tagged: true, // Mark document as Tagged PDF
	displayTitle: true, // Display of document title in window title
	info: {
		title: 'Awesome PDF document from pdfmake'
	},

    header: function (currentPage, pageCount) {
        return {
            text: 'Header: ' + currentPage.toString() + ' of ' + pageCount,
            ...makeGenericMark('Artifact', { type: 'Layout' })
        }
    },
    footer: function (currentPage, pageCount) {
        return {
            text: 'Footer: ' + currentPage.toString() + ' of ' + pageCount,
            ...makeGenericMark('Artifact', { type: 'Pagination' })
        }
    },
    content: [
        {
            text: 'Tables',
            style: 'header',
            ...makeGenericMark('H1')
        },
        {
            text: 'This is a sample PDF printed with pdfmake',
            ...makeGenericMark('P')
        },
        {
            image: 'images/sampleImage.jpg',
            fit: [100, 100],
            ...makeGenericMark('Figure', { alt: 'Sample image' })
        },
        {
            table: {
                heights: 40,
                body: [
                    ['row 1', 'column B'],
                    ['row 2', 'column B'],
                    ['row 3', 'column B']
                ],
            }
        },
        {
            stack: [
                {
                    text: ['Text 1', 'Text 2', 'Text 3'],
                    ...makeGenericMark('P')
                }
            ],
        }
    ],
    styles: {
        header: {
            fontSize: 18,
            bold: true,
            margin: [0, 0, 0, 10]
        },
    },
};

var now = new Date();

var pdf = pdfmake.createPdf(docDefinition);
pdf.write('pdfs/accessibilty01.pdf').then(() => {
    console.log(new Date() - now);
}, err => {
    console.error(err);
});
