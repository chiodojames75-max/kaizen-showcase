// Dec 13 · Add friends: invite link, QR code (qrcode-generator by Kazuhiko Arase, MIT license), scan, requests
try{(function(){
//---------------------------------------------------------------------
//
// QR Code Generator for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//  http://www.opensource.org/licenses/mit-license.php
//
// The word 'QR Code' is registered trademark of
// DENSO WAVE INCORPORATED
//  http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------

var qrcode = function() {

  //---------------------------------------------------------------------
  // qrcode
  //---------------------------------------------------------------------

  /**
   * qrcode
   * @param typeNumber 1 to 40
   * @param errorCorrectionLevel 'L','M','Q','H'
   */
  var qrcode = function(typeNumber, errorCorrectionLevel) {

    var PAD0 = 0xEC;
    var PAD1 = 0x11;

    var _typeNumber = typeNumber;
    var _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
    var _modules = null;
    var _moduleCount = 0;
    var _dataCache = null;
    var _dataList = [];

    var _this = {};

    var makeImpl = function(test, maskPattern) {

      _moduleCount = _typeNumber * 4 + 17;
      _modules = function(moduleCount) {
        var modules = new Array(moduleCount);
        for (var row = 0; row < moduleCount; row += 1) {
          modules[row] = new Array(moduleCount);
          for (var col = 0; col < moduleCount; col += 1) {
            modules[row][col] = null;
          }
        }
        return modules;
      }(_moduleCount);

      setupPositionProbePattern(0, 0);
      setupPositionProbePattern(_moduleCount - 7, 0);
      setupPositionProbePattern(0, _moduleCount - 7);
      setupPositionAdjustPattern();
      setupTimingPattern();
      setupTypeInfo(test, maskPattern);

      if (_typeNumber >= 7) {
        setupTypeNumber(test);
      }

      if (_dataCache == null) {
        _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
      }

      mapData(_dataCache, maskPattern);
    };

    var setupPositionProbePattern = function(row, col) {

      for (var r = -1; r <= 7; r += 1) {

        if (row + r <= -1 || _moduleCount <= row + r) continue;

        for (var c = -1; c <= 7; c += 1) {

          if (col + c <= -1 || _moduleCount <= col + c) continue;

          if ( (0 <= r && r <= 6 && (c == 0 || c == 6) )
              || (0 <= c && c <= 6 && (r == 0 || r == 6) )
              || (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
            _modules[row + r][col + c] = true;
          } else {
            _modules[row + r][col + c] = false;
          }
        }
      }
    };

    var getBestMaskPattern = function() {

      var minLostPoint = 0;
      var pattern = 0;

      for (var i = 0; i < 8; i += 1) {

        makeImpl(true, i);

        var lostPoint = QRUtil.getLostPoint(_this);

        if (i == 0 || minLostPoint > lostPoint) {
          minLostPoint = lostPoint;
          pattern = i;
        }
      }

      return pattern;
    };

    var setupTimingPattern = function() {

      for (var r = 8; r < _moduleCount - 8; r += 1) {
        if (_modules[r][6] != null) {
          continue;
        }
        _modules[r][6] = (r % 2 == 0);
      }

      for (var c = 8; c < _moduleCount - 8; c += 1) {
        if (_modules[6][c] != null) {
          continue;
        }
        _modules[6][c] = (c % 2 == 0);
      }
    };

    var setupPositionAdjustPattern = function() {

      var pos = QRUtil.getPatternPosition(_typeNumber);

      for (var i = 0; i < pos.length; i += 1) {

        for (var j = 0; j < pos.length; j += 1) {

          var row = pos[i];
          var col = pos[j];

          if (_modules[row][col] != null) {
            continue;
          }

          for (var r = -2; r <= 2; r += 1) {

            for (var c = -2; c <= 2; c += 1) {

              if (r == -2 || r == 2 || c == -2 || c == 2
                  || (r == 0 && c == 0) ) {
                _modules[row + r][col + c] = true;
              } else {
                _modules[row + r][col + c] = false;
              }
            }
          }
        }
      }
    };

    var setupTypeNumber = function(test) {

      var bits = QRUtil.getBCHTypeNumber(_typeNumber);

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
      }

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
      }
    };

    var setupTypeInfo = function(test, maskPattern) {

      var data = (_errorCorrectionLevel << 3) | maskPattern;
      var bits = QRUtil.getBCHTypeInfo(data);

      // vertical
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 6) {
          _modules[i][8] = mod;
        } else if (i < 8) {
          _modules[i + 1][8] = mod;
        } else {
          _modules[_moduleCount - 15 + i][8] = mod;
        }
      }

      // horizontal
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 8) {
          _modules[8][_moduleCount - i - 1] = mod;
        } else if (i < 9) {
          _modules[8][15 - i - 1 + 1] = mod;
        } else {
          _modules[8][15 - i - 1] = mod;
        }
      }

      // fixed module
      _modules[_moduleCount - 8][8] = (!test);
    };

    var mapData = function(data, maskPattern) {

      var inc = -1;
      var row = _moduleCount - 1;
      var bitIndex = 7;
      var byteIndex = 0;
      var maskFunc = QRUtil.getMaskFunction(maskPattern);

      for (var col = _moduleCount - 1; col > 0; col -= 2) {

        if (col == 6) col -= 1;

        while (true) {

          for (var c = 0; c < 2; c += 1) {

            if (_modules[row][col - c] == null) {

              var dark = false;

              if (byteIndex < data.length) {
                dark = ( ( (data[byteIndex] >>> bitIndex) & 1) == 1);
              }

              var mask = maskFunc(row, col - c);

              if (mask) {
                dark = !dark;
              }

              _modules[row][col - c] = dark;
              bitIndex -= 1;

              if (bitIndex == -1) {
                byteIndex += 1;
                bitIndex = 7;
              }
            }
          }

          row += inc;

          if (row < 0 || _moduleCount <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    };

    var createBytes = function(buffer, rsBlocks) {

      var offset = 0;

      var maxDcCount = 0;
      var maxEcCount = 0;

      var dcdata = new Array(rsBlocks.length);
      var ecdata = new Array(rsBlocks.length);

      for (var r = 0; r < rsBlocks.length; r += 1) {

        var dcCount = rsBlocks[r].dataCount;
        var ecCount = rsBlocks[r].totalCount - dcCount;

        maxDcCount = Math.max(maxDcCount, dcCount);
        maxEcCount = Math.max(maxEcCount, ecCount);

        dcdata[r] = new Array(dcCount);

        for (var i = 0; i < dcdata[r].length; i += 1) {
          dcdata[r][i] = 0xff & buffer.getBuffer()[i + offset];
        }
        offset += dcCount;

        var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
        var rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);

        var modPoly = rawPoly.mod(rsPoly);
        ecdata[r] = new Array(rsPoly.getLength() - 1);
        for (var i = 0; i < ecdata[r].length; i += 1) {
          var modIndex = i + modPoly.getLength() - ecdata[r].length;
          ecdata[r][i] = (modIndex >= 0)? modPoly.getAt(modIndex) : 0;
        }
      }

      var totalCodeCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalCodeCount += rsBlocks[i].totalCount;
      }

      var data = new Array(totalCodeCount);
      var index = 0;

      for (var i = 0; i < maxDcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < dcdata[r].length) {
            data[index] = dcdata[r][i];
            index += 1;
          }
        }
      }

      for (var i = 0; i < maxEcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < ecdata[r].length) {
            data[index] = ecdata[r][i];
            index += 1;
          }
        }
      }

      return data;
    };

    var createData = function(typeNumber, errorCorrectionLevel, dataList) {

      var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectionLevel);

      var buffer = qrBitBuffer();

      for (var i = 0; i < dataList.length; i += 1) {
        var data = dataList[i];
        buffer.put(data.getMode(), 4);
        buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
        data.write(buffer);
      }

      // calc num max data.
      var totalDataCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalDataCount += rsBlocks[i].dataCount;
      }

      if (buffer.getLengthInBits() > totalDataCount * 8) {
        throw 'code length overflow. ('
          + buffer.getLengthInBits()
          + '>'
          + totalDataCount * 8
          + ')';
      }

      // end code
      if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
        buffer.put(0, 4);
      }

      // padding
      while (buffer.getLengthInBits() % 8 != 0) {
        buffer.putBit(false);
      }

      // padding
      while (true) {

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD0, 8);

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD1, 8);
      }

      return createBytes(buffer, rsBlocks);
    };

    _this.addData = function(data, mode) {

      mode = mode || 'Byte';

      var newData = null;

      switch(mode) {
      case 'Numeric' :
        newData = qrNumber(data);
        break;
      case 'Alphanumeric' :
        newData = qrAlphaNum(data);
        break;
      case 'Byte' :
        newData = qr8BitByte(data);
        break;
      case 'Kanji' :
        newData = qrKanji(data);
        break;
      default :
        throw 'mode:' + mode;
      }

      _dataList.push(newData);
      _dataCache = null;
    };

    _this.isDark = function(row, col) {
      if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
        throw row + ',' + col;
      }
      return _modules[row][col];
    };

    _this.getModuleCount = function() {
      return _moduleCount;
    };

    _this.make = function() {
      if (_typeNumber < 1) {
        var typeNumber = 1;

        for (; typeNumber < 40; typeNumber++) {
          var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, _errorCorrectionLevel);
          var buffer = qrBitBuffer();

          for (var i = 0; i < _dataList.length; i++) {
            var data = _dataList[i];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
            data.write(buffer);
          }

          var totalDataCount = 0;
          for (var i = 0; i < rsBlocks.length; i++) {
            totalDataCount += rsBlocks[i].dataCount;
          }

          if (buffer.getLengthInBits() <= totalDataCount * 8) {
            break;
          }
        }

        _typeNumber = typeNumber;
      }

      makeImpl(false, getBestMaskPattern() );
    };

    _this.createTableTag = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var qrHtml = '';

      qrHtml += '<table style="';
      qrHtml += ' border-width: 0px; border-style: none;';
      qrHtml += ' border-collapse: collapse;';
      qrHtml += ' padding: 0px; margin: ' + margin + 'px;';
      qrHtml += '">';
      qrHtml += '<tbody>';

      for (var r = 0; r < _this.getModuleCount(); r += 1) {

        qrHtml += '<tr>';

        for (var c = 0; c < _this.getModuleCount(); c += 1) {
          qrHtml += '<td style="';
          qrHtml += ' border-width: 0px; border-style: none;';
          qrHtml += ' border-collapse: collapse;';
          qrHtml += ' padding: 0px; margin: 0px;';
          qrHtml += ' width: ' + cellSize + 'px;';
          qrHtml += ' height: ' + cellSize + 'px;';
          qrHtml += ' background-color: ';
          qrHtml += _this.isDark(r, c)? '#000000' : '#ffffff';
          qrHtml += ';';
          qrHtml += '"/>';
        }

        qrHtml += '</tr>';
      }

      qrHtml += '</tbody>';
      qrHtml += '</table>';

      return qrHtml;
    };

    _this.createSvgTag = function(cellSize, margin, alt, title) {

      var opts = {};
      if (typeof arguments[0] == 'object') {
        // Called by options.
        opts = arguments[0];
        // overwrite cellSize and margin.
        cellSize = opts.cellSize;
        margin = opts.margin;
        alt = opts.alt;
        title = opts.title;
      }

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      // Compose alt property surrogate
      alt = (typeof alt === 'string') ? {text: alt} : alt || {};
      alt.text = alt.text || null;
      alt.id = (alt.text) ? alt.id || 'qrcode-description' : null;

      // Compose title property surrogate
      title = (typeof title === 'string') ? {text: title} : title || {};
      title.text = title.text || null;
      title.id = (title.text) ? title.id || 'qrcode-title' : null;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var c, mc, r, mr, qrSvg='', rect;

      rect = 'l' + cellSize + ',0 0,' + cellSize +
        ' -' + cellSize + ',0 0,-' + cellSize + 'z ';

      qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
      qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : '';
      qrSvg += ' viewBox="0 0 ' + size + ' ' + size + '" ';
      qrSvg += ' preserveAspectRatio="xMinYMin meet"';
      qrSvg += (title.text || alt.text) ? ' role="img" aria-labelledby="' +
          escapeXml([title.id, alt.id].join(' ').trim() ) + '"' : '';
      qrSvg += '>';
      qrSvg += (title.text) ? '<title id="' + escapeXml(title.id) + '">' +
          escapeXml(title.text) + '</title>' : '';
      qrSvg += (alt.text) ? '<description id="' + escapeXml(alt.id) + '">' +
          escapeXml(alt.text) + '</description>' : '';
      qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
      qrSvg += '<path d="';

      for (r = 0; r < _this.getModuleCount(); r += 1) {
        mr = r * cellSize + margin;
        for (c = 0; c < _this.getModuleCount(); c += 1) {
          if (_this.isDark(r, c) ) {
            mc = c*cellSize+margin;
            qrSvg += 'M' + mc + ',' + mr + rect;
          }
        }
      }

      qrSvg += '" stroke="transparent" fill="black"/>';
      qrSvg += '</svg>';

      return qrSvg;
    };

    _this.createDataURL = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      return createDataURL(size, size, function(x, y) {
        if (min <= x && x < max && min <= y && y < max) {
          var c = Math.floor( (x - min) / cellSize);
          var r = Math.floor( (y - min) / cellSize);
          return _this.isDark(r, c)? 0 : 1;
        } else {
          return 1;
        }
      } );
    };

    _this.createImgTag = function(cellSize, margin, alt) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;

      var img = '';
      img += '<img';
      img += '\u0020src="';
      img += _this.createDataURL(cellSize, margin);
      img += '"';
      img += '\u0020width="';
      img += size;
      img += '"';
      img += '\u0020height="';
      img += size;
      img += '"';
      if (alt) {
        img += '\u0020alt="';
        img += escapeXml(alt);
        img += '"';
      }
      img += '/>';

      return img;
    };

    var escapeXml = function(s) {
      var escaped = '';
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charAt(i);
        switch(c) {
        case '<': escaped += '&lt;'; break;
        case '>': escaped += '&gt;'; break;
        case '&': escaped += '&amp;'; break;
        case '"': escaped += '&quot;'; break;
        default : escaped += c; break;
        }
      }
      return escaped;
    };

    var _createHalfASCII = function(margin) {
      var cellSize = 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r1, r2, p;

      var blocks = {
        '██': '█',
        '█ ': '▀',
        ' █': '▄',
        '  ': ' '
      };

      var blocksLastLineNoMargin = {
        '██': '▀',
        '█ ': '▀',
        ' █': ' ',
        '  ': ' '
      };

      var ascii = '';
      for (y = 0; y < size; y += 2) {
        r1 = Math.floor((y - min) / cellSize);
        r2 = Math.floor((y + 1 - min) / cellSize);
        for (x = 0; x < size; x += 1) {
          p = '█';

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
            p = ' ';
          }

          if (min <= x && x < max && min <= y+1 && y+1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
            p += ' ';
          }
          else {
            p += '█';
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          ascii += (margin < 1 && y+1 >= max) ? blocksLastLineNoMargin[p] : blocks[p];
        }

        ascii += '\n';
      }

      if (size % 2 && margin > 0) {
        return ascii.substring(0, ascii.length - size - 1) + Array(size+1).join('▀');
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.createASCII = function(cellSize, margin) {
      cellSize = cellSize || 1;

      if (cellSize < 2) {
        return _createHalfASCII(margin);
      }

      cellSize -= 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r, p;

      var white = Array(cellSize+1).join('██');
      var black = Array(cellSize+1).join('  ');

      var ascii = '';
      var line = '';
      for (y = 0; y < size; y += 1) {
        r = Math.floor( (y - min) / cellSize);
        line = '';
        for (x = 0; x < size; x += 1) {
          p = 1;

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
            p = 0;
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          line += p ? white : black;
        }

        for (r = 0; r < cellSize; r += 1) {
          ascii += line + '\n';
        }
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.renderTo2dContext = function(context, cellSize) {
      cellSize = cellSize || 2;
      var length = _this.getModuleCount();
      for (var row = 0; row < length; row++) {
        for (var col = 0; col < length; col++) {
          context.fillStyle = _this.isDark(row, col) ? 'black' : 'white';
          context.fillRect(row * cellSize, col * cellSize, cellSize, cellSize);
        }
      }
    }

    return _this;
  };

  //---------------------------------------------------------------------
  // qrcode.stringToBytes
  //---------------------------------------------------------------------

  qrcode.stringToBytesFuncs = {
    'default' : function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        bytes.push(c & 0xff);
      }
      return bytes;
    }
  };

  qrcode.stringToBytes = qrcode.stringToBytesFuncs['default'];

  //---------------------------------------------------------------------
  // qrcode.createStringToBytes
  //---------------------------------------------------------------------

  /**
   * @param unicodeData base64 string of byte array.
   * [16bit Unicode],[16bit Bytes], ...
   * @param numChars
   */
  qrcode.createStringToBytes = function(unicodeData, numChars) {

    // create conversion map.

    var unicodeMap = function() {

      var bin = base64DecodeInputStream(unicodeData);
      var read = function() {
        var b = bin.read();
        if (b == -1) throw 'eof';
        return b;
      };

      var count = 0;
      var unicodeMap = {};
      while (true) {
        var b0 = bin.read();
        if (b0 == -1) break;
        var b1 = read();
        var b2 = read();
        var b3 = read();
        var k = String.fromCharCode( (b0 << 8) | b1);
        var v = (b2 << 8) | b3;
        unicodeMap[k] = v;
        count += 1;
      }
      if (count != numChars) {
        throw count + ' != ' + numChars;
      }

      return unicodeMap;
    }();

    var unknownChar = '?'.charCodeAt(0);

    return function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        if (c < 128) {
          bytes.push(c);
        } else {
          var b = unicodeMap[s.charAt(i)];
          if (typeof b == 'number') {
            if ( (b & 0xff) == b) {
              // 1byte
              bytes.push(b);
            } else {
              // 2bytes
              bytes.push(b >>> 8);
              bytes.push(b & 0xff);
            }
          } else {
            bytes.push(unknownChar);
          }
        }
      }
      return bytes;
    };
  };

  //---------------------------------------------------------------------
  // QRMode
  //---------------------------------------------------------------------

  var QRMode = {
    MODE_NUMBER :    1 << 0,
    MODE_ALPHA_NUM : 1 << 1,
    MODE_8BIT_BYTE : 1 << 2,
    MODE_KANJI :     1 << 3
  };

  //---------------------------------------------------------------------
  // QRErrorCorrectionLevel
  //---------------------------------------------------------------------

  var QRErrorCorrectionLevel = {
    L : 1,
    M : 0,
    Q : 3,
    H : 2
  };

  //---------------------------------------------------------------------
  // QRMaskPattern
  //---------------------------------------------------------------------

  var QRMaskPattern = {
    PATTERN000 : 0,
    PATTERN001 : 1,
    PATTERN010 : 2,
    PATTERN011 : 3,
    PATTERN100 : 4,
    PATTERN101 : 5,
    PATTERN110 : 6,
    PATTERN111 : 7
  };

  //---------------------------------------------------------------------
  // QRUtil
  //---------------------------------------------------------------------

  var QRUtil = function() {

    var PATTERN_POSITION_TABLE = [
      [],
      [6, 18],
      [6, 22],
      [6, 26],
      [6, 30],
      [6, 34],
      [6, 22, 38],
      [6, 24, 42],
      [6, 26, 46],
      [6, 28, 50],
      [6, 30, 54],
      [6, 32, 58],
      [6, 34, 62],
      [6, 26, 46, 66],
      [6, 26, 48, 70],
      [6, 26, 50, 74],
      [6, 30, 54, 78],
      [6, 30, 56, 82],
      [6, 30, 58, 86],
      [6, 34, 62, 90],
      [6, 28, 50, 72, 94],
      [6, 26, 50, 74, 98],
      [6, 30, 54, 78, 102],
      [6, 28, 54, 80, 106],
      [6, 32, 58, 84, 110],
      [6, 30, 58, 86, 114],
      [6, 34, 62, 90, 118],
      [6, 26, 50, 74, 98, 122],
      [6, 30, 54, 78, 102, 126],
      [6, 26, 52, 78, 104, 130],
      [6, 30, 56, 82, 108, 134],
      [6, 34, 60, 86, 112, 138],
      [6, 30, 58, 86, 114, 142],
      [6, 34, 62, 90, 118, 146],
      [6, 30, 54, 78, 102, 126, 150],
      [6, 24, 50, 76, 102, 128, 154],
      [6, 28, 54, 80, 106, 132, 158],
      [6, 32, 58, 84, 110, 136, 162],
      [6, 26, 54, 82, 110, 138, 166],
      [6, 30, 58, 86, 114, 142, 170]
    ];
    var G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0);
    var G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0);
    var G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1);

    var _this = {};

    var getBCHDigit = function(data) {
      var digit = 0;
      while (data != 0) {
        digit += 1;
        data >>>= 1;
      }
      return digit;
    };

    _this.getBCHTypeInfo = function(data) {
      var d = data << 10;
      while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
        d ^= (G15 << (getBCHDigit(d) - getBCHDigit(G15) ) );
      }
      return ( (data << 10) | d) ^ G15_MASK;
    };

    _this.getBCHTypeNumber = function(data) {
      var d = data << 12;
      while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
        d ^= (G18 << (getBCHDigit(d) - getBCHDigit(G18) ) );
      }
      return (data << 12) | d;
    };

    _this.getPatternPosition = function(typeNumber) {
      return PATTERN_POSITION_TABLE[typeNumber - 1];
    };

    _this.getMaskFunction = function(maskPattern) {

      switch (maskPattern) {

      case QRMaskPattern.PATTERN000 :
        return function(i, j) { return (i + j) % 2 == 0; };
      case QRMaskPattern.PATTERN001 :
        return function(i, j) { return i % 2 == 0; };
      case QRMaskPattern.PATTERN010 :
        return function(i, j) { return j % 3 == 0; };
      case QRMaskPattern.PATTERN011 :
        return function(i, j) { return (i + j) % 3 == 0; };
      case QRMaskPattern.PATTERN100 :
        return function(i, j) { return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 == 0; };
      case QRMaskPattern.PATTERN101 :
        return function(i, j) { return (i * j) % 2 + (i * j) % 3 == 0; };
      case QRMaskPattern.PATTERN110 :
        return function(i, j) { return ( (i * j) % 2 + (i * j) % 3) % 2 == 0; };
      case QRMaskPattern.PATTERN111 :
        return function(i, j) { return ( (i * j) % 3 + (i + j) % 2) % 2 == 0; };

      default :
        throw 'bad maskPattern:' + maskPattern;
      }
    };

    _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
      var a = qrPolynomial([1], 0);
      for (var i = 0; i < errorCorrectLength; i += 1) {
        a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0) );
      }
      return a;
    };

    _this.getLengthInBits = function(mode, type) {

      if (1 <= type && type < 10) {

        // 1 - 9

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 10;
        case QRMode.MODE_ALPHA_NUM : return 9;
        case QRMode.MODE_8BIT_BYTE : return 8;
        case QRMode.MODE_KANJI     : return 8;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 27) {

        // 10 - 26

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 12;
        case QRMode.MODE_ALPHA_NUM : return 11;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 10;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 41) {

        // 27 - 40

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 14;
        case QRMode.MODE_ALPHA_NUM : return 13;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 12;
        default :
          throw 'mode:' + mode;
        }

      } else {
        throw 'type:' + type;
      }
    };

    _this.getLostPoint = function(qrcode) {

      var moduleCount = qrcode.getModuleCount();

      var lostPoint = 0;

      // LEVEL1

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount; col += 1) {

          var sameCount = 0;
          var dark = qrcode.isDark(row, col);

          for (var r = -1; r <= 1; r += 1) {

            if (row + r < 0 || moduleCount <= row + r) {
              continue;
            }

            for (var c = -1; c <= 1; c += 1) {

              if (col + c < 0 || moduleCount <= col + c) {
                continue;
              }

              if (r == 0 && c == 0) {
                continue;
              }

              if (dark == qrcode.isDark(row + r, col + c) ) {
                sameCount += 1;
              }
            }
          }

          if (sameCount > 5) {
            lostPoint += (3 + sameCount - 5);
          }
        }
      };

      // LEVEL2

      for (var row = 0; row < moduleCount - 1; row += 1) {
        for (var col = 0; col < moduleCount - 1; col += 1) {
          var count = 0;
          if (qrcode.isDark(row, col) ) count += 1;
          if (qrcode.isDark(row + 1, col) ) count += 1;
          if (qrcode.isDark(row, col + 1) ) count += 1;
          if (qrcode.isDark(row + 1, col + 1) ) count += 1;
          if (count == 0 || count == 4) {
            lostPoint += 3;
          }
        }
      }

      // LEVEL3

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount - 6; col += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row, col + 1)
              &&  qrcode.isDark(row, col + 2)
              &&  qrcode.isDark(row, col + 3)
              &&  qrcode.isDark(row, col + 4)
              && !qrcode.isDark(row, col + 5)
              &&  qrcode.isDark(row, col + 6) ) {
            lostPoint += 40;
          }
        }
      }

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount - 6; row += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row + 1, col)
              &&  qrcode.isDark(row + 2, col)
              &&  qrcode.isDark(row + 3, col)
              &&  qrcode.isDark(row + 4, col)
              && !qrcode.isDark(row + 5, col)
              &&  qrcode.isDark(row + 6, col) ) {
            lostPoint += 40;
          }
        }
      }

      // LEVEL4

      var darkCount = 0;

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount; row += 1) {
          if (qrcode.isDark(row, col) ) {
            darkCount += 1;
          }
        }
      }

      var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
      lostPoint += ratio * 10;

      return lostPoint;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // QRMath
  //---------------------------------------------------------------------

  var QRMath = function() {

    var EXP_TABLE = new Array(256);
    var LOG_TABLE = new Array(256);

    // initialize tables
    for (var i = 0; i < 8; i += 1) {
      EXP_TABLE[i] = 1 << i;
    }
    for (var i = 8; i < 256; i += 1) {
      EXP_TABLE[i] = EXP_TABLE[i - 4]
        ^ EXP_TABLE[i - 5]
        ^ EXP_TABLE[i - 6]
        ^ EXP_TABLE[i - 8];
    }
    for (var i = 0; i < 255; i += 1) {
      LOG_TABLE[EXP_TABLE[i] ] = i;
    }

    var _this = {};

    _this.glog = function(n) {

      if (n < 1) {
        throw 'glog(' + n + ')';
      }

      return LOG_TABLE[n];
    };

    _this.gexp = function(n) {

      while (n < 0) {
        n += 255;
      }

      while (n >= 256) {
        n -= 255;
      }

      return EXP_TABLE[n];
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrPolynomial
  //---------------------------------------------------------------------

  function qrPolynomial(num, shift) {

    if (typeof num.length == 'undefined') {
      throw num.length + '/' + shift;
    }

    var _num = function() {
      var offset = 0;
      while (offset < num.length && num[offset] == 0) {
        offset += 1;
      }
      var _num = new Array(num.length - offset + shift);
      for (var i = 0; i < num.length - offset; i += 1) {
        _num[i] = num[i + offset];
      }
      return _num;
    }();

    var _this = {};

    _this.getAt = function(index) {
      return _num[index];
    };

    _this.getLength = function() {
      return _num.length;
    };

    _this.multiply = function(e) {

      var num = new Array(_this.getLength() + e.getLength() - 1);

      for (var i = 0; i < _this.getLength(); i += 1) {
        for (var j = 0; j < e.getLength(); j += 1) {
          num[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i) ) + QRMath.glog(e.getAt(j) ) );
        }
      }

      return qrPolynomial(num, 0);
    };

    _this.mod = function(e) {

      if (_this.getLength() - e.getLength() < 0) {
        return _this;
      }

      var ratio = QRMath.glog(_this.getAt(0) ) - QRMath.glog(e.getAt(0) );

      var num = new Array(_this.getLength() );
      for (var i = 0; i < _this.getLength(); i += 1) {
        num[i] = _this.getAt(i);
      }

      for (var i = 0; i < e.getLength(); i += 1) {
        num[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i) ) + ratio);
      }

      // recursive call
      return qrPolynomial(num, 0).mod(e);
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // QRRSBlock
  //---------------------------------------------------------------------

  var QRRSBlock = function() {

    var RS_BLOCK_TABLE = [

      // L
      // M
      // Q
      // H

      // 1
      [1, 26, 19],
      [1, 26, 16],
      [1, 26, 13],
      [1, 26, 9],

      // 2
      [1, 44, 34],
      [1, 44, 28],
      [1, 44, 22],
      [1, 44, 16],

      // 3
      [1, 70, 55],
      [1, 70, 44],
      [2, 35, 17],
      [2, 35, 13],

      // 4
      [1, 100, 80],
      [2, 50, 32],
      [2, 50, 24],
      [4, 25, 9],

      // 5
      [1, 134, 108],
      [2, 67, 43],
      [2, 33, 15, 2, 34, 16],
      [2, 33, 11, 2, 34, 12],

      // 6
      [2, 86, 68],
      [4, 43, 27],
      [4, 43, 19],
      [4, 43, 15],

      // 7
      [2, 98, 78],
      [4, 49, 31],
      [2, 32, 14, 4, 33, 15],
      [4, 39, 13, 1, 40, 14],

      // 8
      [2, 121, 97],
      [2, 60, 38, 2, 61, 39],
      [4, 40, 18, 2, 41, 19],
      [4, 40, 14, 2, 41, 15],

      // 9
      [2, 146, 116],
      [3, 58, 36, 2, 59, 37],
      [4, 36, 16, 4, 37, 17],
      [4, 36, 12, 4, 37, 13],

      // 10
      [2, 86, 68, 2, 87, 69],
      [4, 69, 43, 1, 70, 44],
      [6, 43, 19, 2, 44, 20],
      [6, 43, 15, 2, 44, 16],

      // 11
      [4, 101, 81],
      [1, 80, 50, 4, 81, 51],
      [4, 50, 22, 4, 51, 23],
      [3, 36, 12, 8, 37, 13],

      // 12
      [2, 116, 92, 2, 117, 93],
      [6, 58, 36, 2, 59, 37],
      [4, 46, 20, 6, 47, 21],
      [7, 42, 14, 4, 43, 15],

      // 13
      [4, 133, 107],
      [8, 59, 37, 1, 60, 38],
      [8, 44, 20, 4, 45, 21],
      [12, 33, 11, 4, 34, 12],

      // 14
      [3, 145, 115, 1, 146, 116],
      [4, 64, 40, 5, 65, 41],
      [11, 36, 16, 5, 37, 17],
      [11, 36, 12, 5, 37, 13],

      // 15
      [5, 109, 87, 1, 110, 88],
      [5, 65, 41, 5, 66, 42],
      [5, 54, 24, 7, 55, 25],
      [11, 36, 12, 7, 37, 13],

      // 16
      [5, 122, 98, 1, 123, 99],
      [7, 73, 45, 3, 74, 46],
      [15, 43, 19, 2, 44, 20],
      [3, 45, 15, 13, 46, 16],

      // 17
      [1, 135, 107, 5, 136, 108],
      [10, 74, 46, 1, 75, 47],
      [1, 50, 22, 15, 51, 23],
      [2, 42, 14, 17, 43, 15],

      // 18
      [5, 150, 120, 1, 151, 121],
      [9, 69, 43, 4, 70, 44],
      [17, 50, 22, 1, 51, 23],
      [2, 42, 14, 19, 43, 15],

      // 19
      [3, 141, 113, 4, 142, 114],
      [3, 70, 44, 11, 71, 45],
      [17, 47, 21, 4, 48, 22],
      [9, 39, 13, 16, 40, 14],

      // 20
      [3, 135, 107, 5, 136, 108],
      [3, 67, 41, 13, 68, 42],
      [15, 54, 24, 5, 55, 25],
      [15, 43, 15, 10, 44, 16],

      // 21
      [4, 144, 116, 4, 145, 117],
      [17, 68, 42],
      [17, 50, 22, 6, 51, 23],
      [19, 46, 16, 6, 47, 17],

      // 22
      [2, 139, 111, 7, 140, 112],
      [17, 74, 46],
      [7, 54, 24, 16, 55, 25],
      [34, 37, 13],

      // 23
      [4, 151, 121, 5, 152, 122],
      [4, 75, 47, 14, 76, 48],
      [11, 54, 24, 14, 55, 25],
      [16, 45, 15, 14, 46, 16],

      // 24
      [6, 147, 117, 4, 148, 118],
      [6, 73, 45, 14, 74, 46],
      [11, 54, 24, 16, 55, 25],
      [30, 46, 16, 2, 47, 17],

      // 25
      [8, 132, 106, 4, 133, 107],
      [8, 75, 47, 13, 76, 48],
      [7, 54, 24, 22, 55, 25],
      [22, 45, 15, 13, 46, 16],

      // 26
      [10, 142, 114, 2, 143, 115],
      [19, 74, 46, 4, 75, 47],
      [28, 50, 22, 6, 51, 23],
      [33, 46, 16, 4, 47, 17],

      // 27
      [8, 152, 122, 4, 153, 123],
      [22, 73, 45, 3, 74, 46],
      [8, 53, 23, 26, 54, 24],
      [12, 45, 15, 28, 46, 16],

      // 28
      [3, 147, 117, 10, 148, 118],
      [3, 73, 45, 23, 74, 46],
      [4, 54, 24, 31, 55, 25],
      [11, 45, 15, 31, 46, 16],

      // 29
      [7, 146, 116, 7, 147, 117],
      [21, 73, 45, 7, 74, 46],
      [1, 53, 23, 37, 54, 24],
      [19, 45, 15, 26, 46, 16],

      // 30
      [5, 145, 115, 10, 146, 116],
      [19, 75, 47, 10, 76, 48],
      [15, 54, 24, 25, 55, 25],
      [23, 45, 15, 25, 46, 16],

      // 31
      [13, 145, 115, 3, 146, 116],
      [2, 74, 46, 29, 75, 47],
      [42, 54, 24, 1, 55, 25],
      [23, 45, 15, 28, 46, 16],

      // 32
      [17, 145, 115],
      [10, 74, 46, 23, 75, 47],
      [10, 54, 24, 35, 55, 25],
      [19, 45, 15, 35, 46, 16],

      // 33
      [17, 145, 115, 1, 146, 116],
      [14, 74, 46, 21, 75, 47],
      [29, 54, 24, 19, 55, 25],
      [11, 45, 15, 46, 46, 16],

      // 34
      [13, 145, 115, 6, 146, 116],
      [14, 74, 46, 23, 75, 47],
      [44, 54, 24, 7, 55, 25],
      [59, 46, 16, 1, 47, 17],

      // 35
      [12, 151, 121, 7, 152, 122],
      [12, 75, 47, 26, 76, 48],
      [39, 54, 24, 14, 55, 25],
      [22, 45, 15, 41, 46, 16],

      // 36
      [6, 151, 121, 14, 152, 122],
      [6, 75, 47, 34, 76, 48],
      [46, 54, 24, 10, 55, 25],
      [2, 45, 15, 64, 46, 16],

      // 37
      [17, 152, 122, 4, 153, 123],
      [29, 74, 46, 14, 75, 47],
      [49, 54, 24, 10, 55, 25],
      [24, 45, 15, 46, 46, 16],

      // 38
      [4, 152, 122, 18, 153, 123],
      [13, 74, 46, 32, 75, 47],
      [48, 54, 24, 14, 55, 25],
      [42, 45, 15, 32, 46, 16],

      // 39
      [20, 147, 117, 4, 148, 118],
      [40, 75, 47, 7, 76, 48],
      [43, 54, 24, 22, 55, 25],
      [10, 45, 15, 67, 46, 16],

      // 40
      [19, 148, 118, 6, 149, 119],
      [18, 75, 47, 31, 76, 48],
      [34, 54, 24, 34, 55, 25],
      [20, 45, 15, 61, 46, 16]
    ];

    var qrRSBlock = function(totalCount, dataCount) {
      var _this = {};
      _this.totalCount = totalCount;
      _this.dataCount = dataCount;
      return _this;
    };

    var _this = {};

    var getRsBlockTable = function(typeNumber, errorCorrectionLevel) {

      switch(errorCorrectionLevel) {
      case QRErrorCorrectionLevel.L :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
      case QRErrorCorrectionLevel.M :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
      case QRErrorCorrectionLevel.Q :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
      case QRErrorCorrectionLevel.H :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
      default :
        return undefined;
      }
    };

    _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {

      var rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);

      if (typeof rsBlock == 'undefined') {
        throw 'bad rs block @ typeNumber:' + typeNumber +
            '/errorCorrectionLevel:' + errorCorrectionLevel;
      }

      var length = rsBlock.length / 3;

      var list = [];

      for (var i = 0; i < length; i += 1) {

        var count = rsBlock[i * 3 + 0];
        var totalCount = rsBlock[i * 3 + 1];
        var dataCount = rsBlock[i * 3 + 2];

        for (var j = 0; j < count; j += 1) {
          list.push(qrRSBlock(totalCount, dataCount) );
        }
      }

      return list;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrBitBuffer
  //---------------------------------------------------------------------

  var qrBitBuffer = function() {

    var _buffer = [];
    var _length = 0;

    var _this = {};

    _this.getBuffer = function() {
      return _buffer;
    };

    _this.getAt = function(index) {
      var bufIndex = Math.floor(index / 8);
      return ( (_buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
    };

    _this.put = function(num, length) {
      for (var i = 0; i < length; i += 1) {
        _this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
      }
    };

    _this.getLengthInBits = function() {
      return _length;
    };

    _this.putBit = function(bit) {

      var bufIndex = Math.floor(_length / 8);
      if (_buffer.length <= bufIndex) {
        _buffer.push(0);
      }

      if (bit) {
        _buffer[bufIndex] |= (0x80 >>> (_length % 8) );
      }

      _length += 1;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrNumber
  //---------------------------------------------------------------------

  var qrNumber = function(data) {

    var _mode = QRMode.MODE_NUMBER;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var data = _data;

      var i = 0;

      while (i + 2 < data.length) {
        buffer.put(strToNum(data.substring(i, i + 3) ), 10);
        i += 3;
      }

      if (i < data.length) {
        if (data.length - i == 1) {
          buffer.put(strToNum(data.substring(i, i + 1) ), 4);
        } else if (data.length - i == 2) {
          buffer.put(strToNum(data.substring(i, i + 2) ), 7);
        }
      }
    };

    var strToNum = function(s) {
      var num = 0;
      for (var i = 0; i < s.length; i += 1) {
        num = num * 10 + chatToNum(s.charAt(i) );
      }
      return num;
    };

    var chatToNum = function(c) {
      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      }
      throw 'illegal char :' + c;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrAlphaNum
  //---------------------------------------------------------------------

  var qrAlphaNum = function(data) {

    var _mode = QRMode.MODE_ALPHA_NUM;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var s = _data;

      var i = 0;

      while (i + 1 < s.length) {
        buffer.put(
          getCode(s.charAt(i) ) * 45 +
          getCode(s.charAt(i + 1) ), 11);
        i += 2;
      }

      if (i < s.length) {
        buffer.put(getCode(s.charAt(i) ), 6);
      }
    };

    var getCode = function(c) {

      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      } else if ('A' <= c && c <= 'Z') {
        return c.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
      } else {
        switch (c) {
        case ' ' : return 36;
        case '$' : return 37;
        case '%' : return 38;
        case '*' : return 39;
        case '+' : return 40;
        case '-' : return 41;
        case '.' : return 42;
        case '/' : return 43;
        case ':' : return 44;
        default :
          throw 'illegal char :' + c;
        }
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qr8BitByte
  //---------------------------------------------------------------------

  var qr8BitByte = function(data) {

    var _mode = QRMode.MODE_8BIT_BYTE;
    var _data = data;
    var _bytes = qrcode.stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _bytes.length;
    };

    _this.write = function(buffer) {
      for (var i = 0; i < _bytes.length; i += 1) {
        buffer.put(_bytes[i], 8);
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrKanji
  //---------------------------------------------------------------------

  var qrKanji = function(data) {

    var _mode = QRMode.MODE_KANJI;
    var _data = data;

    var stringToBytes = qrcode.stringToBytesFuncs['SJIS'];
    if (!stringToBytes) {
      throw 'sjis not supported.';
    }
    !function(c, code) {
      // self test for sjis support.
      var test = stringToBytes(c);
      if (test.length != 2 || ( (test[0] << 8) | test[1]) != code) {
        throw 'sjis not supported.';
      }
    }('\u53cb', 0x9746);

    var _bytes = stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return ~~(_bytes.length / 2);
    };

    _this.write = function(buffer) {

      var data = _bytes;

      var i = 0;

      while (i + 1 < data.length) {

        var c = ( (0xff & data[i]) << 8) | (0xff & data[i + 1]);

        if (0x8140 <= c && c <= 0x9FFC) {
          c -= 0x8140;
        } else if (0xE040 <= c && c <= 0xEBBF) {
          c -= 0xC140;
        } else {
          throw 'illegal char at ' + (i + 1) + '/' + c;
        }

        c = ( (c >>> 8) & 0xff) * 0xC0 + (c & 0xff);

        buffer.put(c, 13);

        i += 2;
      }

      if (i < data.length) {
        throw 'illegal char at ' + (i + 1);
      }
    };

    return _this;
  };

  //=====================================================================
  // GIF Support etc.
  //

  //---------------------------------------------------------------------
  // byteArrayOutputStream
  //---------------------------------------------------------------------

  var byteArrayOutputStream = function() {

    var _bytes = [];

    var _this = {};

    _this.writeByte = function(b) {
      _bytes.push(b & 0xff);
    };

    _this.writeShort = function(i) {
      _this.writeByte(i);
      _this.writeByte(i >>> 8);
    };

    _this.writeBytes = function(b, off, len) {
      off = off || 0;
      len = len || b.length;
      for (var i = 0; i < len; i += 1) {
        _this.writeByte(b[i + off]);
      }
    };

    _this.writeString = function(s) {
      for (var i = 0; i < s.length; i += 1) {
        _this.writeByte(s.charCodeAt(i) );
      }
    };

    _this.toByteArray = function() {
      return _bytes;
    };

    _this.toString = function() {
      var s = '';
      s += '[';
      for (var i = 0; i < _bytes.length; i += 1) {
        if (i > 0) {
          s += ',';
        }
        s += _bytes[i];
      }
      s += ']';
      return s;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64EncodeOutputStream
  //---------------------------------------------------------------------

  var base64EncodeOutputStream = function() {

    var _buffer = 0;
    var _buflen = 0;
    var _length = 0;
    var _base64 = '';

    var _this = {};

    var writeEncoded = function(b) {
      _base64 += String.fromCharCode(encode(b & 0x3f) );
    };

    var encode = function(n) {
      if (n < 0) {
        // error.
      } else if (n < 26) {
        return 0x41 + n;
      } else if (n < 52) {
        return 0x61 + (n - 26);
      } else if (n < 62) {
        return 0x30 + (n - 52);
      } else if (n == 62) {
        return 0x2b;
      } else if (n == 63) {
        return 0x2f;
      }
      throw 'n:' + n;
    };

    _this.writeByte = function(n) {

      _buffer = (_buffer << 8) | (n & 0xff);
      _buflen += 8;
      _length += 1;

      while (_buflen >= 6) {
        writeEncoded(_buffer >>> (_buflen - 6) );
        _buflen -= 6;
      }
    };

    _this.flush = function() {

      if (_buflen > 0) {
        writeEncoded(_buffer << (6 - _buflen) );
        _buffer = 0;
        _buflen = 0;
      }

      if (_length % 3 != 0) {
        // padding
        var padlen = 3 - _length % 3;
        for (var i = 0; i < padlen; i += 1) {
          _base64 += '=';
        }
      }
    };

    _this.toString = function() {
      return _base64;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64DecodeInputStream
  //---------------------------------------------------------------------

  var base64DecodeInputStream = function(str) {

    var _str = str;
    var _pos = 0;
    var _buffer = 0;
    var _buflen = 0;

    var _this = {};

    _this.read = function() {

      while (_buflen < 8) {

        if (_pos >= _str.length) {
          if (_buflen == 0) {
            return -1;
          }
          throw 'unexpected end of file./' + _buflen;
        }

        var c = _str.charAt(_pos);
        _pos += 1;

        if (c == '=') {
          _buflen = 0;
          return -1;
        } else if (c.match(/^\s$/) ) {
          // ignore if whitespace.
          continue;
        }

        _buffer = (_buffer << 6) | decode(c.charCodeAt(0) );
        _buflen += 6;
      }

      var n = (_buffer >>> (_buflen - 8) ) & 0xff;
      _buflen -= 8;
      return n;
    };

    var decode = function(c) {
      if (0x41 <= c && c <= 0x5a) {
        return c - 0x41;
      } else if (0x61 <= c && c <= 0x7a) {
        return c - 0x61 + 26;
      } else if (0x30 <= c && c <= 0x39) {
        return c - 0x30 + 52;
      } else if (c == 0x2b) {
        return 62;
      } else if (c == 0x2f) {
        return 63;
      } else {
        throw 'c:' + c;
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // gifImage (B/W)
  //---------------------------------------------------------------------

  var gifImage = function(width, height) {

    var _width = width;
    var _height = height;
    var _data = new Array(width * height);

    var _this = {};

    _this.setPixel = function(x, y, pixel) {
      _data[y * _width + x] = pixel;
    };

    _this.write = function(out) {

      //---------------------------------
      // GIF Signature

      out.writeString('GIF87a');

      //---------------------------------
      // Screen Descriptor

      out.writeShort(_width);
      out.writeShort(_height);

      out.writeByte(0x80); // 2bit
      out.writeByte(0);
      out.writeByte(0);

      //---------------------------------
      // Global Color Map

      // black
      out.writeByte(0x00);
      out.writeByte(0x00);
      out.writeByte(0x00);

      // white
      out.writeByte(0xff);
      out.writeByte(0xff);
      out.writeByte(0xff);

      //---------------------------------
      // Image Descriptor

      out.writeString(',');
      out.writeShort(0);
      out.writeShort(0);
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(0);

      //---------------------------------
      // Local Color Map

      //---------------------------------
      // Raster Data

      var lzwMinCodeSize = 2;
      var raster = getLZWRaster(lzwMinCodeSize);

      out.writeByte(lzwMinCodeSize);

      var offset = 0;

      while (raster.length - offset > 255) {
        out.writeByte(255);
        out.writeBytes(raster, offset, 255);
        offset += 255;
      }

      out.writeByte(raster.length - offset);
      out.writeBytes(raster, offset, raster.length - offset);
      out.writeByte(0x00);

      //---------------------------------
      // GIF Terminator
      out.writeString(';');
    };

    var bitOutputStream = function(out) {

      var _out = out;
      var _bitLength = 0;
      var _bitBuffer = 0;

      var _this = {};

      _this.write = function(data, length) {

        if ( (data >>> length) != 0) {
          throw 'length over';
        }

        while (_bitLength + length >= 8) {
          _out.writeByte(0xff & ( (data << _bitLength) | _bitBuffer) );
          length -= (8 - _bitLength);
          data >>>= (8 - _bitLength);
          _bitBuffer = 0;
          _bitLength = 0;
        }

        _bitBuffer = (data << _bitLength) | _bitBuffer;
        _bitLength = _bitLength + length;
      };

      _this.flush = function() {
        if (_bitLength > 0) {
          _out.writeByte(_bitBuffer);
        }
      };

      return _this;
    };

    var getLZWRaster = function(lzwMinCodeSize) {

      var clearCode = 1 << lzwMinCodeSize;
      var endCode = (1 << lzwMinCodeSize) + 1;
      var bitLength = lzwMinCodeSize + 1;

      // Setup LZWTable
      var table = lzwTable();

      for (var i = 0; i < clearCode; i += 1) {
        table.add(String.fromCharCode(i) );
      }
      table.add(String.fromCharCode(clearCode) );
      table.add(String.fromCharCode(endCode) );

      var byteOut = byteArrayOutputStream();
      var bitOut = bitOutputStream(byteOut);

      // clear code
      bitOut.write(clearCode, bitLength);

      var dataIndex = 0;

      var s = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;

      while (dataIndex < _data.length) {

        var c = String.fromCharCode(_data[dataIndex]);
        dataIndex += 1;

        if (table.contains(s + c) ) {

          s = s + c;

        } else {

          bitOut.write(table.indexOf(s), bitLength);

          if (table.size() < 0xfff) {

            if (table.size() == (1 << bitLength) ) {
              bitLength += 1;
            }

            table.add(s + c);
          }

          s = c;
        }
      }

      bitOut.write(table.indexOf(s), bitLength);

      // end code
      bitOut.write(endCode, bitLength);

      bitOut.flush();

      return byteOut.toByteArray();
    };

    var lzwTable = function() {

      var _map = {};
      var _size = 0;

      var _this = {};

      _this.add = function(key) {
        if (_this.contains(key) ) {
          throw 'dup key:' + key;
        }
        _map[key] = _size;
        _size += 1;
      };

      _this.size = function() {
        return _size;
      };

      _this.indexOf = function(key) {
        return _map[key];
      };

      _this.contains = function(key) {
        return typeof _map[key] != 'undefined';
      };

      return _this;
    };

    return _this;
  };

  var createDataURL = function(width, height, getPixel) {
    var gif = gifImage(width, height);
    for (var y = 0; y < height; y += 1) {
      for (var x = 0; x < width; x += 1) {
        gif.setPixel(x, y, getPixel(x, y) );
      }
    }

    var b = byteArrayOutputStream();
    gif.write(b);

    var base64 = base64EncodeOutputStream();
    var bytes = b.toByteArray();
    for (var i = 0; i < bytes.length; i += 1) {
      base64.writeByte(bytes[i]);
    }
    base64.flush();

    return 'data:image/gif;base64,' + base64;
  };

  //---------------------------------------------------------------------
  // returns qrcode function.

  return qrcode;
}();

// multibyte support
!function() {

  qrcode.stringToBytesFuncs['UTF-8'] = function(s) {
    // http://stackoverflow.com/questions/18729405/how-to-convert-utf8-string-to-byte-array
    function toUTF8Array(str) {
      var utf8 = [];
      for (var i=0; i < str.length; i++) {
        var charcode = str.charCodeAt(i);
        if (charcode < 0x80) utf8.push(charcode);
        else if (charcode < 0x800) {
          utf8.push(0xc0 | (charcode >> 6),
              0x80 | (charcode & 0x3f));
        }
        else if (charcode < 0xd800 || charcode >= 0xe000) {
          utf8.push(0xe0 | (charcode >> 12),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
        // surrogate pair
        else {
          i++;
          // UTF-16 encodes 0x10000-0x10FFFF by
          // subtracting 0x10000 and splitting the
          // 20 bits of 0x0-0xFFFFF into two halves
          charcode = 0x10000 + (((charcode & 0x3ff)<<10)
            | (str.charCodeAt(i) & 0x3ff));
          utf8.push(0xf0 | (charcode >>18),
              0x80 | ((charcode>>12) & 0x3f),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
      }
      return utf8;
    }
    return toUTF8Array(s);
  };

}();

(function (factory) {
  if (typeof define === 'function' && define.amd) {
      define([], factory);
  } else if (typeof exports === 'object') {
      module.exports = factory();
  }
}(function () {
    return qrcode;
}));
  'use strict';
  var FR = window.KZFR; if (!FR || window.__kzinv) return; window.__kzinv = 1;
  // Dec 13 · the founder ("too hard to add people unless you tell someone your username"): one Add friends sheet.
  // Search, your invite link (one tap and they're adding you), your QR code, scan theirs, and requests.
  // The link is kaizengrow.app/add/?u=you. With Kaizen installed it opens the app on your profile; without it, a web page.
  var A = FR.api, esc = FR.esc;
  var post = function (m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} };
  var fd = function () { return FR.fd || {}; };
  var toast = function (t) { var f = fd().toast; if (f) f(t); };
  var me = function () { var st = fd().state || {}; return st.prof || FR.ls.get('kzfr.profile', null); };
  var link = function (u) { return 'https://kaizengrow.app/add/?u=' + encodeURIComponent(u); };
  var inviteText = function (u) { return 'Add me on Kaizen so we can keep each other going 💪\n' + link(u); };
  var known = {};
  var SUN = 'conic-gradient(#FFD64A,#FFA82E,#FF6A30,#F44860,#FFD64A)';
  var RINGS = [SUN, 'linear-gradient(160deg,#7ee0a0,#30D158)', 'linear-gradient(160deg,#c4b5fd,#8b5cf6)', 'linear-gradient(160deg,#93c5fd,#3b82f6)'];
  var MARK = '<svg viewBox="56 52 88 78" aria-hidden="true"><path d="M64 122 H136 L100 60 L82 91" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="square"/></svg>';
  var IC = {
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    srch: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    msg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
    qr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="1.8"/><rect x="14" y="3" width="7" height="7" rx="1.8"/><rect x="3" y="14" width="7" height="7" rx="1.8"/><path d="M14 14h3v3M21 14v.01M17 21h4v-4M14 18v3"/></svg>',
    scan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M4 12h16"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>',
    chk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>',
    add: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="9" cy="8" r="4"/><path d="M2 21c0-3.9 3.1-7 7-7s7 3.1 7 7M19 8v6M16 11h6"/></svg>'
  };
  function av(p, i, size) {
    var ini = fd().initial ? fd().initial(p || {}) : esc(((p && (p.display_name || p.username)) || '?').charAt(0).toUpperCase());
    var sz = size || 40;
    return '<span class="kzi-av" style="background:' + RINGS[(i || 0) % 4] + ';width:' + sz + 'px;height:' + sz + 'px"><span class="fd-av" style="font-size:' + Math.round(sz * .4) + 'px!important">' + ini + '</span></span>';
  }
  function remember(rows) { (rows || []).forEach(function (r) { if (r && r.id) known[r.id] = r; }); }
  function copyLink(u) {
    var t = link(u);
    if (FR.native()) post({ type: 'copyText', text: t });
    else if (navigator.clipboard) navigator.clipboard.writeText(t).catch(function () {});
    toast('Link copied');
  }
  function send() {
    var p = me(); if (!p || !p.username) return toast('Pick a username first');
    var t = inviteText(p.username);
    if (FR.native()) post({ type: 'friendInvite', text: t }); else if (navigator.share) navigator.share({ text: t }).catch(function () {}); else copyLink(p.username);
  }
  function relBtn(r) {
    if (r.rel === 'me') return '<span class="kzi-st">You</span>';
    if (r.rel === 'friends') return '<span class="kzi-st">Friends</span>';
    if (r.rel === 'sent') return '<span class="kzi-st">Requested</span>';
    if (r.rel === 'asked') return '<button type="button" class="kzi-acc" data-k="acc" data-u="' + esc(r.id) + '">' + IC.chk + 'Accept</button>';
    return '<button type="button" class="kzi-acc" data-k="add" data-u="' + esc(r.id) + '">' + IC.add + 'Add</button>';
  }
  function row(r, i, right) {
    return '<div class="kzi-rq" data-row="' + esc(r.id) + '"><button type="button" class="kzi-who" data-k="prof" data-u="' + esc(r.id) + '">' + av(r, i + 1, 40) +
      '<span class="t"><b>' + esc(r.display_name || r.username) + '</b><small>@' + esc(r.username) + '</small></span></button>' + right + '</div>';
  }
  // Dec 14 · the founder: requests show here (and in Activity), and every friend is listed, not just three bubbles.
  function lists(ib) {
    var reqs = ib.requests || [], sent = ib.sent || [], fr = ib.friends || [], h = '';
    remember(reqs); remember(sent); remember(fr);
    if (reqs.length) h += '<div class="kzi-sec"><b>Requests</b><span class="n">' + reqs.length + '</span></div>' + reqs.map(function (r, i) {
      return row(r, i, '<button type="button" class="kzi-acc" data-k="acc" data-u="' + esc(r.id) + '">' + IC.chk + 'Accept</button><button type="button" class="kzi-ign" data-k="ign" data-u="' + esc(r.id) + '" aria-label="Not now">' + IC.x + '</button>');
    }).join('');
    if (sent.length) h += '<div class="kzi-sec"><b>Sent</b><small>' + sent.length + '</small></div>' + sent.map(function (r, i) { return row(r, i, '<span class="kzi-st">Requested</span>'); }).join('');
    h += '<div class="kzi-sec"><b>Friends</b><small>' + fr.length + '</small></div>';
    h += fr.length ? fr.map(function (f, i) { return row(f, i, '<span class="kzi-st on">Friends</span>'); }).join('') : '<p class="kzi-fine" style="margin-top:4px">None yet. Send your link.</p>';
    return h;
  }
  var cur = null;
  function closeSheet(now) {
    var el = cur; cur = null; if (!el) return;
    el.classList.remove('in'); setTimeout(function () { el.remove(); if (!document.querySelector('.fd-ly, .kzi-wrap, .kzi-qr')) post({ type: 'pageScroll', on: true }); }, now ? 0 : 300);
  }
  function sheet() {
    var p = me(); if (!p || !p.username) { toast('Sign in to Friends first'); return; }
    closeSheet(true);
    var ib = (fd().state || {}).inbox || {}, reqs = ib.requests || [], fr = ib.friends || [];
    remember(reqs); remember(fr);
    var h = '<div class="kzi-dim" data-k="x"></div><div class="kzi-sh" role="dialog" aria-modal="true" aria-label="Add friends"><div class="kzi-grab"></div>' +
      '<div class="kzi-hd"><b>Add friends</b><button type="button" class="kzi-x" data-k="x" aria-label="Close">' + IC.x + '</button></div>' +
      '<label class="kzi-srch">' + IC.srch + '<input id="kzi-q" type="search" placeholder="Search by username" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search"></label>' +
      '<div id="kzi-res"></div><div class="kzi-body">' +
      '<div class="kzi-inv"><span class="wm">' + MARK + '</span><span class="lb">YOUR INVITE LINK</span><b class="h">They tap it, you’re added</b>' +
      '<button type="button" class="kzi-pill" data-k="copy" aria-label="Copy your invite link"><span class="u"><i>kaizengrow.app</i>/add/' + esc(p.username) + '</span><span class="c">' + IC.copy + '</span></button>' +
      '<button type="button" class="kzi-send" data-k="send">' + IC.msg + 'Send invite</button>' +
      '<div class="kzi-two"><button type="button" data-k="qr">' + IC.qr + 'My QR code</button><button type="button" data-k="scan">' + IC.scan + 'Scan a code</button></div></div>';
    h += '<div class="kzi-lists">' + lists(ib) + '</div>';
    h += '<p class="kzi-fine">Friends only see your counts. Never the names of your habits, goals or to-dos.</p></div></div>';
    var el = document.createElement('div'); el.className = 'kzi-wrap'; el.innerHTML = h; document.body.appendChild(el); cur = el;
    post({ type: 'pageScroll', on: false });
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('in'); }); });
    var q = el.querySelector('#kzi-q'), res = el.querySelector('#kzi-res'), body = el.querySelector('.kzi-body'), t = 0, n = 0;
    var fresh = FR.freshInbox ? FR.freshInbox() : A.inbox();
    Promise.resolve(fresh).then(function (nib) { var box = el.isConnected && el.querySelector('.kzi-lists'); if (box && nib) { if (fd().state) fd().state.inbox = nib; box.innerHTML = lists(nib); } }).catch(function () {});
    q.addEventListener('input', function () {
      clearTimeout(t); var v = q.value.trim().replace(/^@/, ''); if (v.length < 2) { res.innerHTML = ''; body.style.display = ''; return; }
      body.style.display = 'none'; var my = ++n;
      t = setTimeout(function () {
        A.search(v).then(function (rows) { if (my !== n) return; rows = rows || []; remember(rows);
          res.innerHTML = rows.length ? rows.map(function (r, i) { return row(r, i, relBtn(r)); }).join('') : '<p class="kzi-fine">No one with that username. Send them your link instead.</p>';
        }).catch(function () { res.innerHTML = '<p class="kzi-fine">Couldn’t search. Check your connection.</p>'; });
      }, 250);
    });
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-k]'); if (!b) return; var k = b.getAttribute('data-k'), uid = b.getAttribute('data-u');
      if (k === 'x') return closeSheet();
      if (k === 'copy') return copyLink(p.username);
      if (k === 'send') return send();
      if (k === 'qr') return qrView('me');
      if (k === 'scan') return scan();
      if (k === 'prof' && uid && fd().profile) { post({ type: 'tapFeel' }); return fd().profile(uid); }
      if (k === 'flist') { closeSheet(); var u = me(); var fb = document.querySelector('[data-a="inbox"]'); if (fb) fb.click(); return; }
      if (k === 'ign' && uid) { var rw = b.closest('.kzi-rq'); A.remove(uid).then(function () { if (rw) rw.remove(); fd().refresh && fd().refresh(true); }); return; }
      if ((k === 'acc' || k === 'add') && uid) {
        b.disabled = true;
        (k === 'acc' ? A.accept(uid) : A.addFriend(uid)).then(function (r) {
          post({ type: 'tapFeel' });
          if (k === 'acc' || r === 'friends') { var rw = b.closest('.kzi-rq'); b.outerHTML = '<span class="kzi-st on">Friends</span>'; if (rw) { var ig = rw.querySelector('.kzi-ign'); if (ig) ig.remove(); } }
          else b.outerHTML = '<span class="kzi-st">Requested</span>';
          fd().refresh && fd().refresh(true);
        }).catch(function (x) { b.disabled = false; toast((x && x.message) || 'Couldn’t send. Try again.'); });
      }
    });
  }
  // ---------- QR ----------
  function qrSvg(text) {
    var q = qrcode(0, 'H'); q.addData(text); q.make();
    var n = q.getModuleCount(), c = n / 2, r = '', hole = 4.6;
    var inF = function (x, y) { return (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7); };
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      if (!q.isDark(y, x) || inF(x, y)) continue;
      if (Math.abs(x - c + .5) < hole && Math.abs(y - c + .5) < hole) continue;
      r += '<rect x="' + (x + .1) + '" y="' + (y + .1) + '" width=".8" height=".8" rx=".38"/>';
    }
    var f = function (x, y) { return '<rect x="' + (x + .5) + '" y="' + (y + .5) + '" width="6" height="6" rx="1.8" fill="none" stroke="#111" stroke-width="1"/><rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="3" height="3" rx=".9"/>'; };
    return '<svg viewBox="0 0 ' + n + ' ' + n + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="QR code for your invite link"><g fill="#111">' + r + f(0, 0) + f(n - 7, 0) + f(0, n - 7) + '</g>' +
      '<image href="/kzi-icon.png" x="' + (c - 4) + '" y="' + (c - 4) + '" width="8" height="8"/></svg>';
  }
  var qrEl = null;
  function qrClose() { var el = qrEl; qrEl = null; if (!el) return; el.classList.remove('in'); setTimeout(function () { el.remove(); if (!document.querySelector('.fd-ly, .kzi-wrap, .kzi-qr')) post({ type: 'pageScroll', on: true }); }, 300); }
  function qrView() {
    var p = me(); if (!p || !p.username) return;
    if (qrEl) qrEl.remove();
    var el = document.createElement('div'); el.className = 'kzi-qr';
    el.innerHTML = '<div class="kzi-qh"><b>QR code</b><button type="button" class="kzi-x" data-k="x" aria-label="Close">' + IC.x + '</button></div>' +
      '<div class="kzi-seg"><button type="button" class="on">My code</button><button type="button" data-k="scan">Scan</button></div>' +
      '<div class="kzi-qc"><div class="kzi-qw">' + qrSvg(link(p.username)) + '</div><div class="kzi-qn">' + av(p, 0, 38) + '<span><b>' + esc(p.display_name || p.username) + '</b><small>@' + esc(p.username) + '</small></span></div></div>' +
      '<p class="kzi-hint">Have a friend point their camera here</p>' +
      '<button type="button" class="kzi-glass" data-k="send">' + IC.share + 'Share my link</button>';
    document.body.appendChild(el); qrEl = el; post({ type: 'pageScroll', on: false });
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('in'); }); });
    el.addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (!b) return; var k = b.getAttribute('data-k');
      if (k === 'x') return qrClose(); if (k === 'scan') return scan(); if (k === 'send') return send(); });
  }
  function scan() { if (FR.native()) post({ type: 'scanQR' }); else toast('Point your iPhone camera at their code'); }
  // what the scanner (or a link) found
  function userFrom(s) {
    s = String(s || '').trim(); var m = /kaizengrow\.app\/add\/?\?u=([a-z0-9._]{3,20})/i.exec(s) || /kaizengrow\.app\/add\/([a-z0-9._]{3,20})/i.exec(s) || /^kaizengrow:\/\/add\?u=([a-z0-9._]{3,20})/i.exec(s);
    return m ? m[1].toLowerCase() : '';
  }
  FR.scanned = function (s) { var u = userFrom(s); if (!u) { toast('That isn’t a Kaizen code'); return; } openInvite(u); };
  // ---------- opening an invite ----------
  var pendT = 0;
  function openInvite(u) {
    u = String(u || '').toLowerCase(); if (!/^[a-z0-9._]{3,20}$/.test(u)) return;
    var p = me();
    if (!p || !p.username || !FR.fd) {
      FR.ls.set('kzfr.pendinv', { u: u, at: Date.now() });
      if (!pendT) { var tries = 0; pendT = setInterval(function () { var m = me(); if ((m && m.username && FR.fd) || ++tries > 240) { clearInterval(pendT); pendT = 0; var pi = FR.ls.get('kzfr.pendinv', null); if (m && pi && pi.u) { FR.ls.set('kzfr.pendinv', null); openInvite(pi.u); } } }, 1000); }
      setTimeout(function () { toast('Sign in to add @' + u); }, 600);
      return;
    }
    if (p.username === u) { toast('That’s your own invite'); return; }
    closeSheet(true); if (qrEl) { qrEl.remove(); qrEl = null; }
    A.search(u).then(function (rows) {
      var r = (rows || []).filter(function (x) { return String(x.username).toLowerCase() === u; })[0];
      if (!r) { toast('Couldn’t find @' + u); return; }
      remember([r]);
      if (fd().profile) fd().profile(r.id);
      setTimeout(function () { toast(r.rel === 'friends' ? 'You and @' + u + ' are already friends' : 'Opened from @' + u + '’s invite'); }, 450);
    }).catch(function () { toast('Couldn’t open the invite. Check your connection.'); });
  }
  FR.openInvite = openInvite;
  FR.addFriends = sheet;
  // a pending invite from before sign-in
  setTimeout(function () { var pi = FR.ls.get('kzfr.pendinv', null); if (pi && pi.u && Date.now() - (pi.at || 0) < 7 * 864e5) openInvite(pi.u); }, 1500);
  // ---------- you're friends now ----------
  function celebrate(other) {
    var p = me(); if (!p) return;
    other = other || {};
    var el = document.createElement('div'); el.className = 'kzi-yay';
    el.innerHTML = '<div class="kzi-yc"><span class="wm">' + MARK + '</span><div class="pair">' + av(p, 0, 92) + av(other, 1, 92) + '</div><span class="lk">' + IC.chk + '</span>' +
      '<b class="h">You and ' + esc(other.display_name || (other.username ? '@' + other.username : 'your friend')) + ' are friends now</b><p>You’ll see each other’s day in Feed.</p>' +
      '<button type="button" class="kzi-gbtn">Nice</button></div>';
    document.body.appendChild(el); post({ type: 'haptic', n: 2 });
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('in'); }); });
    var done = function () { el.classList.remove('in'); setTimeout(function () { el.remove(); }, 300); };
    el.addEventListener('click', done); setTimeout(done, 4200);
  }
  var acc0 = A.accept; A.accept = function (uid) { return acc0.apply(A, arguments).then(function (r) { var ib = (fd().state || {}).inbox || {}; var o = known[uid] || (ib.requests || []).filter(function (x) { return x.id === uid; })[0]; celebrate(o); return r; }); };
  var add0 = A.addFriend; A.addFriend = function (uid) { return add0.apply(A, arguments).then(function (r) { if (r === 'friends') { var ib = (fd().state || {}).inbox || {}; celebrate(known[uid] || (ib.requests || []).filter(function (x) { return x.id === uid; })[0]); } return r; }); };
  // ---------- look ----------
  var Q = ':not(' + Array(720).join('#Q') + ')', S = 'html body' + Q + ' ', F = '-apple-system,BlinkMacSystemFont,"SF Pro Text","Inter",sans-serif';
  var GL = 'background:linear-gradient(180deg,rgba(255,255,255,.1),rgba(255,255,255,.03))!important;border:1px solid rgba(255,255,255,.12)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.1)!important;color:#fff!important';
  var GN = 'background:linear-gradient(160deg,rgba(80,230,120,.28),rgba(48,209,88,.12) 55%,rgba(30,150,60,.1))!important;border:1px solid rgba(48,209,88,.55)!important;color:#5BE07F!important;-webkit-text-fill-color:#5BE07F!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 8px 22px rgba(48,209,88,.14)!important';
  var css = [
    S + '.kzi-wrap{position:fixed;inset:0;z-index:90;font-family:' + F + '}',
    S + '.kzi-dim{position:absolute;inset:0;background:rgba(0,0,0,.6);opacity:0;transition:opacity .3s}',
    S + '.kzi-wrap.in .kzi-dim{opacity:1}',
    S + '.kzi-sh{position:absolute;left:0;right:0;bottom:0;min-height:78%;max-height:calc(100% - env(safe-area-inset-top,0px) - 24px);overflow:auto;-webkit-overflow-scrolling:touch;background:#121214;border-radius:30px 30px 0 0;border-top:1px solid #2a2a2e;padding:10px 16px calc(env(safe-area-inset-bottom,0px) + var(--tabh,84px) + 20px);transform:translateY(100%);transition:transform .34s cubic-bezier(.2,.9,.25,1)}',
    S + '.kzi-wrap.in .kzi-sh{transform:none}',
    S + '.kzi-grab{width:36px;height:5px;border-radius:3px;background:#3a3a3e;margin:0 auto 12px}',
    S + '.kzi-hd,' + S + '.kzi-qh{display:flex;justify-content:space-between;align-items:center;margin:0 0 12px}',
    S + '.kzi-hd b,' + S + '.kzi-qh b{font:800 23px ' + F + ';letter-spacing:-.4px;color:#fff}',
    S + '.kzi-x{width:34px;height:34px;border-radius:50%;background:#232326!important;border:0!important;display:grid;place-items:center;color:#a1a1aa!important;padding:0}',
    S + '.kzi-x svg{width:15px;height:15px}',
    S + '.kzi-srch{display:flex;align-items:center;gap:9px;height:42px;border-radius:14px;background:#1c1c1f;border:1px solid #26262a;padding:0 12px;color:#6e6e75}',
    S + '.kzi-srch svg{width:17px;height:17px;flex:none}',
    S + '.kzi-srch input{flex:1;min-width:0;background:none!important;border:0!important;outline:0;color:#fff!important;font:500 16px ' + F + ';padding:0;-webkit-appearance:none}',
    S + '.kzi-srch input::placeholder{color:#6e6e75}',
    S + '#kzi-res{margin-top:10px}',
    S + '.kzi-inv{position:relative;overflow:hidden;margin-top:12px;border-radius:22px;padding:15px;background:linear-gradient(165deg,rgba(255,200,90,.22),rgba(235,192,85,.07) 55%,rgba(200,150,40,.04));border:1px solid rgba(235,192,85,.42);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 14px 34px rgba(235,170,60,.12)}',
    S + '.kzi-inv .wm{position:absolute;right:-18px;top:-12px;width:120px;color:#F2CF6E;opacity:.1;pointer-events:none}',
    S + '.kzi-inv .lb{display:block;font:800 10.5px ' + F + ';letter-spacing:1.6px;color:#F2CF6E}',
    S + '.kzi-inv .h{display:block;font:800 18px/1.2 ' + F + ';color:#fff;margin:5px 0 0;letter-spacing:-.3px}',
    S + '.kzi-pill{display:flex;width:100%;align-items:center;justify-content:space-between;margin-top:11px;height:38px;border-radius:11px;background:rgba(0,0,0,.35)!important;border:1px solid rgba(255,255,255,.08)!important;padding:0 4px 0 12px;font:600 13.5px ' + F + ';color:#e4e4e7!important;text-align:left}',
    S + '.kzi-pill .u{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    S + '.kzi-pill i{font-style:normal;color:#F2CF6E}',
    S + '.kzi-pill .c{display:grid;place-items:center;width:32px;height:30px;border-radius:8px;background:rgba(235,192,85,.12);color:#F2CF6E;flex:none}',
    S + '.kzi-pill .c svg{width:15px;height:15px}',
    S + '.kzi-send{display:flex;width:100%;align-items:center;justify-content:center;gap:8px;height:50px;border-radius:15px;margin-top:10px;border:0!important;font:800 16.5px ' + F + ';color:#1b1404!important;-webkit-text-fill-color:#1b1404!important;background:linear-gradient(160deg,#FFD64A,#FFA82E 65%,#F59A2A)!important;box-shadow:0 10px 26px rgba(255,168,46,.3),inset 0 1px 0 rgba(255,255,255,.4)!important}',
    S + '.kzi-send svg{width:19px;height:19px}',
    S + '.kzi-two{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}',
    S + '.kzi-two button,' + S + '.kzi-glass{display:flex;align-items:center;justify-content:center;gap:7px;height:42px;border-radius:13px;font:700 14px ' + F + ';' + GL + '}',
    S + '.kzi-two svg,' + S + '.kzi-glass svg{width:17px;height:17px}',
    S + '.kzi-sec{display:flex;width:100%;align-items:center;gap:8px;margin:18px 2px 8px;background:none!important;border:0!important;padding:0;color:#fff!important;text-align:left}',
    S + '.kzi-sec b{font:800 16px ' + F + ';color:#fff}',
    S + '.kzi-sec small{color:#8b8b92;font:500 13px ' + F + '}',
    S + '.kzi-sec .n{display:inline-grid;place-items:center;min-width:20px;height:20px;border-radius:10px;background:#FF6A30;color:#fff;font:800 11.5px ' + F + ';padding:0 6px}',
    S + '.kzi-frs .stack{margin-left:auto;display:flex;align-items:center}',
    S + '.kzi-frs .stack .kzi-av{margin-left:-9px;box-shadow:0 0 0 2px #121214}',
    S + '.kzi-more{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#2a2a2e;color:#fff;font:800 10px ' + F + ';margin-left:-9px;box-shadow:0 0 0 2px #121214}',
    S + '.kzi-rq{display:flex;align-items:center;gap:8px;padding:8px 8px 8px 9px;border-radius:16px;background:#18181b;border:1px solid #222226;margin-bottom:7px}',
    S + '.kzi-who{flex:1;min-width:0;display:flex;align-items:center;gap:10px;background:none!important;border:0!important;padding:0;text-align:left;color:#fff!important}',
    S + '.kzi-who .t{min-width:0;white-space:nowrap;overflow:hidden}',
    S + '.kzi-who .t b{display:block;font:700 15px ' + F + ';color:#fff;overflow:hidden;text-overflow:ellipsis}',
    S + '.kzi-who .t small{display:block;color:#8b8b92;font:500 12.5px ' + F + ';overflow:hidden;text-overflow:ellipsis}',
    S + '.kzi-av{flex:none;display:inline-grid;border-radius:50%;padding:2px;width:40px;height:40px}',
    S + '.kzi-av > .fd-av{width:100%!important;height:100%!important;min-width:0!important;border-radius:50%!important;background:#111113!important;border:2px solid #111113!important;display:grid!important;place-items:center;color:#fff!important;font-weight:800!important;margin:0!important;overflow:hidden;position:relative}',
    S + '.kzi-acc{flex:none;height:34px;padding:0 11px;border-radius:11px;display:flex;align-items:center;gap:5px;font:800 13px ' + F + ';' + GN + '}',
    S + '.kzi-acc svg{width:14px;height:14px}',
    S + '.kzi-ign{flex:none;width:34px;height:34px;border-radius:11px;display:grid;place-items:center;background:#222225!important;border:0!important;color:#8b8b92!important;padding:0}',
    S + '.kzi-ign svg{width:13px;height:13px}',
    S + '.kzi-st{flex:none;color:#8b8b92;font:700 13px ' + F + ';padding:0 6px}',
    S + '.kzi-st.on{color:#5BE07F}',
    S + '.kzi-fine{color:#7d7d84;font:500 12.5px/1.45 ' + F + ';text-align:center;margin:14px 8px 0}',
    S + '.kzi-qr{position:fixed;inset:0;z-index:95;background:#000;font-family:' + F + ';padding:calc(env(safe-area-inset-top,0px) + 14px) 20px 30px;transform:translateY(100%);transition:transform .34s cubic-bezier(.2,.9,.25,1);overflow:auto}',
    S + '.kzi-qr.in{transform:none}',
    S + '.kzi-seg{display:grid;grid-template-columns:1fr 1fr;padding:4px;border-radius:14px;background:#1a1a1d;border:1px solid #26262a}',
    S + '.kzi-seg button{height:36px;border-radius:10px;border:0!important;background:none!important;font:700 14px ' + F + ';color:#8b8b92!important}',
    S + '.kzi-seg button.on{background:#2a2a2e!important;color:#fff!important}',
    S + '.kzi-qc{margin:26px auto 0;max-width:290px;border-radius:30px;padding:16px 16px 18px;background:linear-gradient(160deg,rgba(255,200,90,.2),rgba(235,192,85,.06) 60%);border:1px solid rgba(235,192,85,.4);box-shadow:0 20px 50px rgba(235,170,60,.15)}',
    S + '.kzi-qw{background:#fff;border-radius:20px;padding:14px}',
    S + '.kzi-qw svg{display:block;width:100%;height:auto}',
    S + '.kzi-qn{display:flex;align-items:center;gap:10px;justify-content:center;margin-top:14px}',
    S + '.kzi-qn b{display:block;font:800 18px ' + F + ';color:#fff}',
    S + '.kzi-qn small{display:block;color:#a1a1aa;font:500 13px ' + F + '}',
    S + '.kzi-hint{text-align:center;color:#8b8b92;font:500 14px ' + F + ';margin:18px 0}',
    S + '.kzi-glass{width:100%;max-width:330px;margin:0 auto;height:50px;font-size:15.5px}',
    S + '.kzi-yay{position:fixed;inset:0;z-index:120;display:grid;place-items:center;background:rgba(0,0,0,.94);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);opacity:0;transition:opacity .3s;font-family:' + F + '}',
    S + '.kzi-yay.in{opacity:1}',
    S + '.kzi-yc{position:relative;text-align:center;padding:24px;transform:scale(.94);transition:transform .4s cubic-bezier(.2,1.4,.4,1)}',
    S + '.kzi-yay.in .kzi-yc{transform:none}',
    S + '.kzi-yc .wm{position:absolute;left:50%;top:40%;width:300px;transform:translate(-50%,-50%);color:#fff;opacity:.07}',
    S + '.kzi-yc .pair{display:flex;justify-content:center}',
    S + '.kzi-yc .pair .kzi-av{box-shadow:0 0 0 5px #000}',
    S + '.kzi-yc .pair .kzi-av + .kzi-av{margin-left:-16px}',
    S + '.kzi-yc .lk{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;margin:-16px auto 0;position:relative;background:linear-gradient(160deg,rgba(80,230,120,.4),rgba(48,209,88,.22));border:1px solid rgba(48,209,88,.6);color:#5BE07F}',
    S + '.kzi-yc .lk svg{width:17px;height:17px}',
    S + '.kzi-yc .h{display:block;font:800 26px/1.15 ' + F + ';letter-spacing:-.4px;color:#fff;margin:22px auto 0;max-width:300px}',
    S + '.kzi-yc p{color:#a1a1aa;font:500 15px ' + F + ';margin:10px 0 0}',
    S + '.kzi-gbtn{display:block;width:220px;margin:26px auto 0;height:50px;border-radius:16px;font:800 16px ' + F + ';' + GN + '}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'kzinv-1213'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}
