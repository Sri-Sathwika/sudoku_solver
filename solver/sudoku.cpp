#include <iostream>
#include <vector>
#include <fstream>
#include<chrono>
using namespace std;
int backtracks;
bool isValid(vector<vector<int>> &board, int row, int col, int num)
{
    for (int i = 0; i < 9; i++)
    {
        if (board[row][i] == num)
        {
            return false;
        }
        if (board[i][col] == num)
        {
            return false;
        }
    }
    int sr = row - row % 3;
    int sc = col - col % 3;
    for (int i = 0; i < 3; i++)
    {
        for (int j = 0; j < 3; j++)
        {
            if (board[sr + i][sc + j] == num)
            {
                return false;
            }
        }
    }
    return true;
}

bool solve(vector<vector<int>> &board)
{
    backtracks=0;
    for (int row = 0; row < 9; row++)
    {
        for (int col = 0; col < 9; col++)
        {
            if (board[row][col] == 0)
            {
                for (int num = 1; num <= 9; num++)
                {
                    if (isValid(board, row, col, num))
                    {
                        board[row][col] = num;

                        if (solve(board))
                            return true;

                        board[row][col] = 0;
                        backtracks++;
                    }
                }
                return false;
            }
        }
    }
    return true;
}

int main()
{
    vector<vector<int>> board(9, vector<int>(9));
    ifstream fin("../solver/input.txt");

    for (int i = 0; i < 9; i++)
    {
        for (int j = 0; j < 9; j++)
        {
            fin >> board[i][j];
        }
    }
    auto start=chrono::high_resolution_clock::now();
    solve(board);

    for (int i = 0; i < 9; i++)
    {
        for (int j = 0; j < 9; j++)
        {
            cout << board[i][j];

            if (j < 8)
                cout << " ";
        }
        cout << endl;
    }
    auto end=chrono::high_resolution_clock::now();
    auto duration=chrono::duration_cast<chrono::milliseconds>(end-start);
    cout<<"Time taken: "<<duration.count()<<endl;
    cout<<"Backtracks: "<<backtracks<<endl;
}