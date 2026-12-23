/*
 * This program is part of the OpenLMIS logistics management information system platform software.
 * Copyright © 2017 VillageReach
 *
 * This program is free software: you can redistribute it and/or modify it under the terms
 * of the GNU Affero General Public License as published by the Free Software Foundation, either
 * version 3 of the License, or (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY;
 * without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 * See the GNU Affero General Public License for more details. You should have received a copy of
 * the GNU Affero General Public License along with this program. If not, see
 * http://www.gnu.org/licenses.  For additional information contact info@OpenLMIS.org.
 */

(function() {

    'use strict';

    /**
     * Report options page: keeps OpenLMIS's Select2 add-on off the report
     * multi-select boxes (<select multiple report-multiselect>).
     *
     * openlmis-form attaches a directive to every <select> that watches
     * element.val(). For a multiple select that value is a new array on every
     * read, so the watch never settles: Angular stops with $rootScope:infdig and
     * the page never finishes loading. For those boxes the report page sets up
     * Select2 itself (ReportGenerateController.reinitializeSelect); here they
     * only get the part of the add-on they need - refresh Select2 when the
     * chosen values change - using $watchCollection, which compares the
     * array's contents.
     */
    angular
        .module('report')
        .config(config);

    config.$inject = ['$provide'];

    function config($provide) {
        $provide.decorator('selectDirective', decorator);
    }

    decorator.$inject = ['$delegate'];

    function decorator($delegate) {

        angular.forEach($delegate, function(directive) {

            /*
             * The openlmis-form Select2 directive: priority 10, no controller
             * required. Angular's own select directive and the other
             * openlmis-form add-ons are left alone.
             */
            if (directive.priority !== 10 || directive.require || !directive.compile) {
                return;
            }

            var compile = directive.compile;

            directive.compile = function() {

                var link = compile.apply(this, arguments),
                    postLink = angular.isFunction(link) ? link : link && link.post;

                return function(scope, element, attrs) {

                    if (!attrs.hasOwnProperty('reportMultiselect')) {
                        return postLink && postLink.apply(this, arguments);
                    }

                    scope.$watchCollection(function() {
                        return element.val();
                    }, function() {
                        if (element.data('select2')) {
                            element.trigger('change.select2');
                        }
                    });

                    scope.$on('$destroy', function() {
                        if (element.data('select2')) {
                            element.select2('destroy');
                        }
                    });
                };
            };
        });

        return $delegate;
    }

})();
