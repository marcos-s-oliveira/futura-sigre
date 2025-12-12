import React from 'react';
import { Card, Table, Button, Spinner } from '@themesberg/react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEdit, faTrash, faPlus, faEye } from '@fortawesome/free-solid-svg-icons';

const DataTable = ({
  title,
  data = [],
  columns = [],
  loading = false,
  onAdd,
  onEdit,
  onDelete,
  onView,
  emptyMessage = "Nenhum registro encontrado"
}) => {
  if (loading) {
    return (
      <Card border="light" className="shadow-sm">
        <Card.Header className="border-bottom d-flex justify-content-between align-items-center">
          <h5 className="mb-0">{title}</h5>
        </Card.Header>
        <Card.Body className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3">Carregando...</p>
        </Card.Body>
      </Card>
    );
  }

  return (
    <Card border="light" className="shadow-sm">
      <Card.Header className="border-bottom d-flex justify-content-between align-items-center">
        <h5 className="mb-0">{title}</h5>
        {onAdd && (
          <Button variant="primary" size="sm" onClick={onAdd}>
            <FontAwesomeIcon icon={faPlus} className="me-2" />
            Adicionar
          </Button>
        )}
      </Card.Header>
      <Card.Body className="p-0">
        {data.length === 0 ? (
          <div className="text-center py-5">
            <p className="text-muted">{emptyMessage}</p>
          </div>
        ) : (
          <Table responsive hover className="align-items-center mb-0">
            <thead className="thead-light">
              <tr>
                {columns.map((column, index) => (
                  <th key={index} className="border-bottom">
                    {column.label}
                  </th>
                ))}
                {(onEdit || onDelete || onView) && (
                  <th className="border-bottom text-center">Ações</th>
                )}
              </tr>
            </thead>
            <tbody>
              {data.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {columns.map((column, colIndex) => (
                    <td key={colIndex} className="border-bottom">
                      {column.render ? column.render(row[column.field], row) : row[column.field]}
                    </td>
                  ))}
                  {(onEdit || onDelete || onView) && (
                    <td className="border-bottom text-center">
                      {onView && (
                        <Button
                          variant="info"
                          size="sm"
                          className="me-1"
                          onClick={() => onView(row)}
                        >
                          <FontAwesomeIcon icon={faEye} />
                        </Button>
                      )}
                      {onEdit && (
                        <Button
                          variant="warning"
                          size="sm"
                          className="me-1"
                          onClick={() => onEdit(row)}
                        >
                          <FontAwesomeIcon icon={faEdit} />
                        </Button>
                      )}
                      {onDelete && (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => onDelete(row)}
                        >
                          <FontAwesomeIcon icon={faTrash} />
                        </Button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card.Body>
    </Card>
  );
};

export default DataTable;
